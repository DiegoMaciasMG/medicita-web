const { pool } = require('../config/database');
const { sendMail, templateConfirmacion, templateCancelacion } = require('../config/email');

// Genera folio único: MC-YYYYMMDD-XXXX
function generarFolio() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MC-${date}-${rand}`;
}

// ─── RF-05: Búsqueda de médicos ───────────────────────────────────────────────
async function buscarMedicos(req, res) {
  const { especialidad_id, nombre, fecha } = req.query;
  try {
    let query = `
      SELECT m.id, u.nombre, u.foto_url, e.nombre AS especialidad,
             m.duracion_cita, m.cedula, m.telefono, m.descripcion
      FROM medicos m
      JOIN usuarios u ON m.usuario_id = u.id
      JOIN especialidades e ON m.especialidad_id = e.id
      WHERE u.activo = TRUE
    `;
    const params = [];
    if (especialidad_id) { query += ' AND m.especialidad_id = ?'; params.push(especialidad_id); }
    if (nombre) { query += ' AND u.nombre LIKE ?'; params.push(`%${nombre}%`); }
    query += ' ORDER BY u.nombre';

    const [medicos] = await pool.query(query, params);
    return res.json(medicos);
  } catch {
    return res.status(500).json({ error: 'Error al buscar médicos.' });
  }
}

// ─── RF-06: Disponibilidad del médico ────────────────────────────────────────
async function getDisponibilidad(req, res) {
  const { id } = req.params;
  const { fecha } = req.query;
  if (!fecha) return res.status(400).json({ error: 'Se requiere el parámetro fecha (YYYY-MM-DD).' });

  try {
    const dateObj = new Date(fecha + 'T00:00:00');
    const diaSemana = dateObj.getDay(); // 0=Dom

    // Horario del médico para ese día
    const [[horario]] = await pool.query(
      'SELECT hora_inicio, hora_fin FROM horarios WHERE medico_id = ? AND dia_semana = ? AND activo = TRUE',
      [id, diaSemana]
    );
    if (!horario) return res.json({ slots: [], mensaje: 'El médico no tiene horario ese día.' });

    // Citas ya agendadas
    const [citasExistentes] = await pool.query(
      `SELECT TIME(fecha_hora) AS hora FROM citas
       WHERE medico_id = ? AND DATE(fecha_hora) = ? AND estado = 'confirmada'`,
      [id, fecha]
    );

    // Bloqueos activos
    const [bloqueos] = await pool.query(
      `SELECT fecha_inicio, fecha_fin FROM bloqueos
       WHERE medico_id = ? AND fecha_inicio <= ? AND fecha_fin >= ?`,
      [id, fecha + ' 23:59:59', fecha + ' 00:00:00']
    );
    if (bloqueos.length > 0) return res.json({ slots: [], mensaje: 'El médico está bloqueado ese día.' });

    const [[medico]] = await pool.query('SELECT duracion_cita FROM medicos WHERE id = ?', [id]);
    const duracion = medico.duracion_cita;

    // Generar slots
    const ocupadas = new Set(citasExistentes.map(c => c.hora.substring(0, 5)));
    const slots = [];
    let [h, m] = horario.hora_inicio.split(':').map(Number);
    const [hFin, mFin] = horario.hora_fin.split(':').map(Number);
    const finMin = hFin * 60 + mFin;

    while (h * 60 + m + duracion <= finMin) {
      const hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      slots.push({ hora, disponible: !ocupadas.has(hora) });
      m += duracion;
      h += Math.floor(m / 60);
      m %= 60;
    }

    return res.json({ slots });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al obtener disponibilidad.' });
  }
}

// ─── RF-06: Agendar cita ──────────────────────────────────────────────────────
async function agendarCita(req, res) {
  const { medico_id, fecha, hora, motivo_consulta } = req.body;
  try {
    // Obtener paciente_id
    const [[paciente]] = await pool.query(
      'SELECT p.id, u.nombre, u.email FROM pacientes p JOIN usuarios u ON p.usuario_id = u.id WHERE u.id = ?',
      [req.user.id]
    );
    if (!paciente) return res.status(400).json({ error: 'Perfil de paciente no encontrado.' });

    const fechaHora = `${fecha} ${hora}:00`;

    // Validar conflicto
    const [[conflicto]] = await pool.query(
      `SELECT id FROM citas WHERE medico_id = ? AND fecha_hora = ? AND estado = 'confirmada'`,
      [medico_id, fechaHora]
    );
    if (conflicto) return res.status(409).json({ error: 'El horario ya está ocupado. Selecciona otra hora.' });

    const folio = generarFolio();
    await pool.query(
      'INSERT INTO citas (paciente_id, medico_id, fecha_hora, motivo_consulta, folio) VALUES (?,?,?,?,?)',
      [paciente.id, medico_id, fechaHora, motivo_consulta, folio]
    );

    // Obtener datos del médico para el correo
    const [[med]] = await pool.query(
      'SELECT u.nombre, u.email FROM medicos m JOIN usuarios u ON m.usuario_id = u.id WHERE m.id = ?',
      [medico_id]
    );

    const fechaStr = new Date(fechaHora).toLocaleDateString('es-MX', { dateStyle: 'long' });
    const horaTpl = hora;
    const tplData = { paciente: paciente.nombre, medico: med.nombre, fecha: fechaStr, hora: horaTpl, folio, motivo: motivo_consulta };

    // RF-07: Notificaciones
    await sendMail(paciente.email, `✅ Cita Confirmada — ${folio}`, templateConfirmacion(tplData));
    await sendMail(med.email, `📅 Nueva cita agendada — ${folio}`, templateConfirmacion({ ...tplData, paciente: `Paciente: ${paciente.nombre}` }));

    return res.status(201).json({ message: 'Cita agendada exitosamente.', folio });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al agendar la cita.' });
  }
}

// ─── RF-08: Cancelar cita ─────────────────────────────────────────────────────
async function cancelarCita(req, res) {
  const { id } = req.params;
  const { motivo } = req.body;
  try {
    const [[cita]] = await pool.query(
      `SELECT c.*, pu.email AS pac_email, pu.nombre AS pac_nombre,
              mu.email AS med_email, mu.nombre AS med_nombre
       FROM citas c
       JOIN pacientes p ON c.paciente_id = p.id
       JOIN usuarios pu ON p.usuario_id = pu.id
       JOIN medicos m ON c.medico_id = m.id
       JOIN usuarios mu ON m.usuario_id = mu.id
       WHERE c.id = ?`,
      [id]
    );
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada.' });
    if (cita.estado !== 'confirmada') return res.status(400).json({ error: 'La cita no puede cancelarse.' });

    // Validar 2 horas de anticipación
    const ahora = new Date();
    const fechaCita = new Date(cita.fecha_hora);
    if ((fechaCita - ahora) < 2 * 60 * 60 * 1000) {
      return res.status(400).json({ error: 'Solo puedes cancelar con al menos 2 horas de anticipación.' });
    }

    await pool.query(
      `UPDATE citas SET estado = 'cancelada', cancelada_por = ?, motivo_cancelacion = ? WHERE id = ?`,
      [req.user.rol, motivo, id]
    );

    const fecha = fechaCita.toLocaleDateString('es-MX', { dateStyle: 'long' });
    const hora = fechaCita.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    const tpl = templateCancelacion({ paciente: cita.pac_nombre, medico: cita.med_nombre, fecha, hora, folio: cita.folio });

    await sendMail(cita.pac_email, `❌ Cita Cancelada — ${cita.folio}`, tpl);
    await sendMail(cita.med_email, `❌ Cita Cancelada — ${cita.folio}`, tpl);

    return res.json({ message: 'Cita cancelada.' });
  } catch {
    return res.status(500).json({ error: 'Error al cancelar la cita.' });
  }
}

// ─── RF-09: Reprogramar cita ──────────────────────────────────────────────────
async function reprogramarCita(req, res) {
  const { id } = req.params;
  const { nueva_fecha, nueva_hora } = req.body;
  try {
    const [[cita]] = await pool.query('SELECT * FROM citas WHERE id = ?', [id]);
    if (!cita || cita.estado !== 'confirmada') {
      return res.status(400).json({ error: 'Cita no válida para reprogramar.' });
    }

    const nuevaFechaHora = `${nueva_fecha} ${nueva_hora}:00`;
    const [[conflicto]] = await pool.query(
      `SELECT id FROM citas WHERE medico_id = ? AND fecha_hora = ? AND estado = 'confirmada' AND id != ?`,
      [cita.medico_id, nuevaFechaHora, id]
    );
    if (conflicto) return res.status(409).json({ error: 'El nuevo horario no está disponible.' });

    await pool.query(
      `UPDATE citas SET fecha_hora = ?, estado = 'confirmada' WHERE id = ?`,
      [nuevaFechaHora, id]
    );

    return res.json({ message: 'Cita reprogramada exitosamente.' });
  } catch {
    return res.status(500).json({ error: 'Error al reprogramar la cita.' });
  }
}

// ─── RF-10: Historial del paciente ────────────────────────────────────────────
async function historialPaciente(req, res) {
  try {
    const [[paciente]] = await pool.query('SELECT id FROM pacientes WHERE usuario_id = ?', [req.user.id]);
    if (!paciente) return res.status(404).json({ error: 'Paciente no encontrado.' });

    const [citas] = await pool.query(
      `SELECT c.id, c.folio, c.fecha_hora, c.estado, c.motivo_consulta,
              u.nombre AS medico, e.nombre AS especialidad
       FROM citas c
       JOIN medicos m ON c.medico_id = m.id
       JOIN usuarios u ON m.usuario_id = u.id
       JOIN especialidades e ON m.especialidad_id = e.id
       WHERE c.paciente_id = ?
       ORDER BY c.fecha_hora DESC`,
      [paciente.id]
    );
    return res.json(citas);
  } catch {
    return res.status(500).json({ error: 'Error al obtener el historial.' });
  }
}

// ─── RF-11: Agenda del médico ─────────────────────────────────────────────────
async function agendaMedico(req, res) {
  const { semana } = req.query; // YYYY-WW o vacío para semana actual
  try {
    const [[medico]] = await pool.query('SELECT id FROM medicos WHERE usuario_id = ?', [req.user.id]);
    if (!medico) return res.status(404).json({ error: 'Médico no encontrado.' });

    const [citas] = await pool.query(
      `SELECT c.id, c.folio, c.fecha_hora, c.estado, c.motivo_consulta,
              pu.nombre AS paciente, p.telefono AS pac_tel
       FROM citas c
       JOIN pacientes p ON c.paciente_id = p.id
       JOIN usuarios pu ON p.usuario_id = pu.id
       WHERE c.medico_id = ?
         AND c.fecha_hora BETWEEN DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00')
                              AND DATE_FORMAT(NOW() + INTERVAL 7 DAY, '%Y-%m-%d 23:59:59')
       ORDER BY c.fecha_hora ASC`,
      [medico.id]
    );
    return res.json(citas);
  } catch {
    return res.status(500).json({ error: 'Error al obtener la agenda.' });
  }
}

// ─── RF-12: Registrar nota clínica ────────────────────────────────────────────
async function registrarNota(req, res) {
  const { citaId } = req.params;
  const { diagnostico, tratamiento, observaciones } = req.body;
  try {
    await pool.query(
      `INSERT INTO notas_clinicas (cita_id, diagnostico, tratamiento, observaciones) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE diagnostico=VALUES(diagnostico), tratamiento=VALUES(tratamiento), observaciones=VALUES(observaciones)`,
      [citaId, diagnostico, tratamiento, observaciones]
    );
    await pool.query(`UPDATE citas SET estado = 'atendida' WHERE id = ?`, [citaId]);
    return res.json({ message: 'Nota clínica registrada.' });
  } catch {
    return res.status(500).json({ error: 'Error al registrar la nota.' });
  }
}

// ─── RF-13: Expediente del paciente ──────────────────────────────────────────
async function expedientePaciente(req, res) {
  const { pacienteId } = req.params;
  try {
    const [[paciente]] = await pool.query(
      `SELECT pu.nombre, pu.email, p.fecha_nacimiento, p.telefono, p.grupo_sanguineo, p.alergias
       FROM pacientes p JOIN usuarios pu ON p.usuario_id = pu.id WHERE p.id = ?`,
      [pacienteId]
    );
    const [historial] = await pool.query(
      `SELECT c.folio, c.fecha_hora, c.estado, c.motivo_consulta,
              n.diagnostico, n.tratamiento, n.observaciones,
              mu.nombre AS medico
       FROM citas c
       JOIN medicos m ON c.medico_id = m.id
       JOIN usuarios mu ON m.usuario_id = mu.id
       LEFT JOIN notas_clinicas n ON n.cita_id = c.id
       WHERE c.paciente_id = ?
       ORDER BY c.fecha_hora DESC`,
      [pacienteId]
    );
    return res.json({ paciente, historial });
  } catch {
    return res.status(500).json({ error: 'Error al obtener el expediente.' });
  }
}

// ─── RF-18: Bloquear horario ──────────────────────────────────────────────────
async function bloquearHorario(req, res) {
  const { fecha_inicio, fecha_fin, motivo } = req.body;
  try {
    const [[medico]] = await pool.query('SELECT id FROM medicos WHERE usuario_id = ?', [req.user.id]);
    await pool.query(
      'INSERT INTO bloqueos (medico_id, fecha_inicio, fecha_fin, motivo) VALUES (?,?,?,?)',
      [medico.id, fecha_inicio, fecha_fin, motivo]
    );
    return res.status(201).json({ message: 'Horario bloqueado exitosamente.' });
  } catch {
    return res.status(500).json({ error: 'Error al bloquear el horario.' });
  }
}

module.exports = {
  buscarMedicos, getDisponibilidad, agendarCita, cancelarCita,
  reprogramarCita, historialPaciente, agendaMedico, registrarNota,
  expedientePaciente, bloquearHorario,
};