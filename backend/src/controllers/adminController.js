const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

// ─── RF-14: Gestión de médicos ────────────────────────────────────────────────
async function listarMedicos(req, res) {
  try {
    const [medicos] = await pool.query(`
      SELECT m.id, u.nombre, u.email, u.activo, e.nombre AS especialidad,
             m.cedula, m.duracion_cita, m.telefono
      FROM medicos m
      JOIN usuarios u ON m.usuario_id = u.id
      JOIN especialidades e ON m.especialidad_id = e.id
      ORDER BY u.nombre
    `);
    return res.json(medicos);
  } catch {
    return res.status(500).json({ error: 'Error al listar médicos.' });
  }
}

async function crearMedico(req, res) {
  const { nombre, email, password, especialidad_id, cedula, duracion_cita, telefono } = req.body;
  try {
    const hash = await bcrypt.hash(password, 12);
    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      const [{ insertId: userId }] = await conn.query(
        'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?,?,?,?)',
        [nombre, email, hash, 'medico']
      );
      await conn.query(
        'INSERT INTO medicos (usuario_id, especialidad_id, cedula, duracion_cita, telefono) VALUES (?,?,?,?,?)',
        [userId, especialidad_id, cedula, duracion_cita || 30, telefono]
      );
      await conn.commit();
      conn.release();
      return res.status(201).json({ message: 'Médico registrado.' });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch {
    return res.status(500).json({ error: 'Error al crear el médico.' });
  }
}

async function toggleMedico(req, res) {
  const { id } = req.params;
  try {
    await pool.query(
      'UPDATE usuarios u JOIN medicos m ON u.id = m.usuario_id SET u.activo = NOT u.activo WHERE m.id = ?',
      [id]
    );
    return res.json({ message: 'Estado del médico actualizado.' });
  } catch {
    return res.status(500).json({ error: 'Error al actualizar el médico.' });
  }
}

// ─── RF-15: Gestión de horarios ───────────────────────────────────────────────
async function setHorarios(req, res) {
  const { medico_id, horarios } = req.body;
  // horarios: [{dia_semana, hora_inicio, hora_fin}]
  try {
    await pool.query('DELETE FROM horarios WHERE medico_id = ?', [medico_id]);
    if (horarios && horarios.length > 0) {
      const vals = horarios.map(h => [medico_id, h.dia_semana, h.hora_inicio, h.hora_fin]);
      await pool.query('INSERT INTO horarios (medico_id, dia_semana, hora_inicio, hora_fin) VALUES ?', [vals]);
    }
    return res.json({ message: 'Horarios actualizados.' });
  } catch {
    return res.status(500).json({ error: 'Error al actualizar horarios.' });
  }
}

// ─── RF-17: Reportes estadísticos ────────────────────────────────────────────
async function getReportes(req, res) {
  const { fecha_inicio, fecha_fin } = req.query;
  const desde = fecha_inicio || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const hasta = fecha_fin || new Date().toISOString().slice(0, 10);

  try {
    const [[totales]] = await pool.query(
      `SELECT COUNT(*) AS total,
              SUM(estado = 'confirmada') AS confirmadas,
              SUM(estado = 'cancelada') AS canceladas,
              SUM(estado = 'atendida') AS atendidas
       FROM citas WHERE DATE(fecha_hora) BETWEEN ? AND ?`,
      [desde, hasta]
    );

    const [porMedico] = await pool.query(
      `SELECT u.nombre AS medico, e.nombre AS especialidad,
              COUNT(*) AS total,
              SUM(c.estado = 'atendida') AS atendidas,
              SUM(c.estado = 'cancelada') AS canceladas
       FROM citas c
       JOIN medicos m ON c.medico_id = m.id
       JOIN usuarios u ON m.usuario_id = u.id
       JOIN especialidades e ON m.especialidad_id = e.id
       WHERE DATE(c.fecha_hora) BETWEEN ? AND ?
       GROUP BY m.id ORDER BY total DESC`,
      [desde, hasta]
    );

    const [porDia] = await pool.query(
      `SELECT DATE(fecha_hora) AS dia, COUNT(*) AS total
       FROM citas WHERE DATE(fecha_hora) BETWEEN ? AND ?
       GROUP BY dia ORDER BY dia`,
      [desde, hasta]
    );

    return res.json({ periodo: { desde, hasta }, totales, porMedico, porDia });
  } catch {
    return res.status(500).json({ error: 'Error al generar reportes.' });
  }
}

async function listarEspecialidades(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM especialidades WHERE activo = TRUE ORDER BY nombre');
    return res.json(rows);
  } catch {
    return res.status(500).json({ error: 'Error al listar especialidades.' });
  }
}

module.exports = { listarMedicos, crearMedico, toggleMedico, setHorarios, getReportes, listarEspecialidades };