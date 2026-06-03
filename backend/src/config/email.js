const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Envía un correo electrónico
 * @param {string} to
 * @param {string} subject
 * @param {string} html
 */
async function sendMail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"MediCita Web" <no-reply@medicita.com>',
      to,
      subject,
      html,
    });
    logger.info(`📧 Email enviado a: ${to}`);
  } catch (err) {
    logger.error(`❌ Error enviando email a ${to}:`, err.message);
  }
}

// ─── Templates ────────────────────────────────────────────────────────────────

function templateConfirmacion({ paciente, medico, fecha, hora, folio, motivo }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:12px;overflow:hidden">
      <div style="background:#1d6fa4;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:24px">🏥 MediCita Web</h1>
        <p style="color:#bde0f7;margin:4px 0 0">Sistema de Gestión de Citas Médicas</p>
      </div>
      <div style="padding:32px">
        <h2 style="color:#1d6fa4">✅ Cita Confirmada</h2>
        <p>Hola <strong>${paciente}</strong>, tu cita ha sido agendada exitosamente.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0">
          <tr><td style="padding:10px;background:#e8f4fd;border-radius:8px 0 0 0;font-weight:bold;color:#555">Folio</td>
              <td style="padding:10px;background:#e8f4fd;border-radius:0 8px 0 0;color:#1d6fa4;font-weight:bold">${folio}</td></tr>
          <tr><td style="padding:10px;background:#f3f8fc;font-weight:bold;color:#555">Médico</td>
              <td style="padding:10px;background:#f3f8fc">${medico}</td></tr>
          <tr><td style="padding:10px;background:#e8f4fd;font-weight:bold;color:#555">Fecha</td>
              <td style="padding:10px;background:#e8f4fd">${fecha}</td></tr>
          <tr><td style="padding:10px;background:#f3f8fc;font-weight:bold;color:#555">Hora</td>
              <td style="padding:10px;background:#f3f8fc">${hora}</td></tr>
          <tr><td style="padding:10px;background:#e8f4fd;font-weight:bold;color:#555">Motivo</td>
              <td style="padding:10px;background:#e8f4fd">${motivo || 'No especificado'}</td></tr>
        </table>
        <p style="color:#888;font-size:13px">Puedes cancelar o reprogramar tu cita con al menos 2 horas de anticipación desde el portal.</p>
      </div>
      <div style="background:#e8f4fd;padding:16px;text-align:center;color:#888;font-size:12px">
        MediCita Web — No responder a este correo
      </div>
    </div>`;
}

function templateCancelacion({ paciente, medico, fecha, hora, folio }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:12px;overflow:hidden">
      <div style="background:#dc2626;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:24px">🏥 MediCita Web</h1>
      </div>
      <div style="padding:32px">
        <h2 style="color:#dc2626">❌ Cita Cancelada</h2>
        <p>Hola <strong>${paciente}</strong>, tu cita con folio <strong>${folio}</strong> ha sido cancelada.</p>
        <p><strong>Médico:</strong> ${medico} | <strong>Fecha:</strong> ${fecha} ${hora}</p>
        <p>Si necesitas reagendar, ingresa al portal MediCita Web.</p>
      </div>
    </div>`;
}

function templateRecordatorio({ paciente, medico, fecha, hora, folio }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:12px;overflow:hidden">
      <div style="background:#0891b2;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:24px">🏥 MediCita Web</h1>
      </div>
      <div style="padding:32px">
        <h2 style="color:#0891b2">⏰ Recordatorio de Cita</h2>
        <p>Hola <strong>${paciente}</strong>, te recordamos que mañana tienes una cita médica.</p>
        <p><strong>Folio:</strong> ${folio} | <strong>Médico:</strong> ${medico}</p>
        <p><strong>Fecha:</strong> ${fecha} a las <strong>${hora}</strong></p>
      </div>
    </div>`;
}

module.exports = { sendMail, templateConfirmacion, templateCancelacion, templateRecordatorio };