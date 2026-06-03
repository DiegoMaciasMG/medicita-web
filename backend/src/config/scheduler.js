const cron = require('node-cron');
const { pool } = require('./database');
const { sendMail, templateRecordatorio } = require('./email');
const logger = require('./logger');

/**
 * Ejecuta todos los días a las 08:00 AM.
 * Envía recordatorios por correo 24 horas antes de cada cita confirmada.
 * RF-16: Recordatorios automáticos.
 */
function scheduleReminders() {
  cron.schedule('0 8 * * *', async () => {
    logger.info('⏰ Ejecutando job de recordatorios...');
    try {
      const [citas] = await pool.query(`
        SELECT c.folio, c.fecha_hora, c.motivo_consulta,
               pu.nombre AS paciente, pu.email AS paciente_email,
               mu.nombre AS medico
        FROM citas c
        JOIN pacientes p ON c.paciente_id = p.id
        JOIN usuarios pu ON p.usuario_id = pu.id
        JOIN medicos m ON c.medico_id = m.id
        JOIN usuarios mu ON m.usuario_id = mu.id
        WHERE c.estado = 'confirmada'
          AND DATE(c.fecha_hora) = DATE(NOW() + INTERVAL 1 DAY)
      `);

      for (const cita of citas) {
        const fecha = new Date(cita.fecha_hora).toLocaleDateString('es-MX', { dateStyle: 'long' });
        const hora = new Date(cita.fecha_hora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        await sendMail(
          cita.paciente_email,
          `⏰ Recordatorio: Cita médica mañana — ${cita.folio}`,
          templateRecordatorio({ paciente: cita.paciente, medico: cita.medico, fecha, hora, folio: cita.folio })
        );
      }
      logger.info(`✅ Recordatorios enviados: ${citas.length}`);
    } catch (err) {
      logger.error('Error en job de recordatorios:', err.message);
    }
  }, { timezone: 'America/Mexico_City' });

  logger.info('📅 Scheduler de recordatorios activado (08:00 AM MX)');
}

module.exports = { scheduleReminders };