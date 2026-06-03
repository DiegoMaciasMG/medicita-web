const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { sendMail } = require('../config/email');

// ─── RF-01: Registro ──────────────────────────────────────────────────────────
async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { nombre, email, password, rol = 'paciente', telefono, fecha_nacimiento } = req.body;

  try {
    const [[existe]] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existe) return res.status(409).json({ error: 'El correo ya está registrado.' });

    const hash = await bcrypt.hash(password, 12);

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      const [{ insertId: userId }] = await conn.query(
        'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?,?,?,?)',
        [nombre, email, hash, rol]
      );

      if (rol === 'paciente') {
        await conn.query(
          'INSERT INTO pacientes (usuario_id, fecha_nacimiento, telefono) VALUES (?,?,?)',
          [userId, fecha_nacimiento || null, telefono || null]
        );
      }

      await conn.commit();
      conn.release();

      const token = jwt.sign({ id: userId, rol }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '8h',
      });

      return res.status(201).json({ message: 'Usuario registrado exitosamente.', token });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al registrar el usuario.' });
  }
}

// ─── RF-02: Login ─────────────────────────────────────────────────────────────
async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  try {
    const [[user]] = await pool.query(
      'SELECT id, nombre, email, password_hash, rol, activo, foto_url FROM usuarios WHERE email = ?',
      [email]
    );

    if (!user || !user.activo) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Credenciales inválidas.' });

    const token = jwt.sign(
      { id: user.id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.json({
      token,
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol, foto_url: user.foto_url },
    });
  } catch {
    return res.status(500).json({ error: 'Error al iniciar sesión.' });
  }
}

// ─── RF-03: Recuperación de contraseña ───────────────────────────────────────
async function forgotPassword(req, res) {
  const { email } = req.body;
  try {
    const [[user]] = await pool.query('SELECT id, nombre FROM usuarios WHERE email = ?', [email]);
    // Siempre responder 200 para no revelar si el email existe
    if (!user) return res.json({ message: 'Si el correo existe, recibirás un enlace de recuperación.' });

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 min

    await pool.query(
      'UPDATE usuarios SET reset_token = ?, reset_expires = ? WHERE id = ?',
      [token, expires, user.id]
    );

    const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendMail(email, '🔐 Recuperación de contraseña — MediCita Web', `
      <p>Hola <strong>${user.nombre}</strong>,</p>
      <p>Haz clic en el siguiente enlace para restablecer tu contraseña (válido 30 minutos):</p>
      <a href="${link}" style="background:#1d6fa4;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">Restablecer contraseña</a>
      <p style="margin-top:16px;color:#888">Si no solicitaste esto, ignora este mensaje.</p>
    `);

    return res.json({ message: 'Si el correo existe, recibirás un enlace de recuperación.' });
  } catch {
    return res.status(500).json({ error: 'Error al procesar la solicitud.' });
  }
}

// ─── Reset password ───────────────────────────────────────────────────────────
async function resetPassword(req, res) {
  const { token, password } = req.body;
  try {
    const [[user]] = await pool.query(
      'SELECT id FROM usuarios WHERE reset_token = ? AND reset_expires > NOW()',
      [token]
    );
    if (!user) return res.status(400).json({ error: 'Token inválido o expirado.' });

    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      'UPDATE usuarios SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
      [hash, user.id]
    );

    return res.json({ message: 'Contraseña restablecida exitosamente.' });
  } catch {
    return res.status(500).json({ error: 'Error al restablecer la contraseña.' });
  }
}

// ─── RF-04: Perfil ────────────────────────────────────────────────────────────
async function getProfile(req, res) {
  try {
    const [[user]] = await pool.query(
      'SELECT id, nombre, email, rol, foto_url, created_at FROM usuarios WHERE id = ?',
      [req.user.id]
    );
    return res.json(user);
  } catch {
    return res.status(500).json({ error: 'Error al obtener el perfil.' });
  }
}

async function updateProfile(req, res) {
  const { nombre, telefono, foto_url } = req.body;
  try {
    await pool.query('UPDATE usuarios SET nombre = ?, foto_url = ? WHERE id = ?',
      [nombre, foto_url, req.user.id]);
    if (req.user.rol === 'paciente') {
      await pool.query('UPDATE pacientes SET telefono = ? WHERE usuario_id = ?',
        [telefono, req.user.id]);
    }
    return res.json({ message: 'Perfil actualizado.' });
  } catch {
    return res.status(500).json({ error: 'Error al actualizar el perfil.' });
  }
}

module.exports = { register, login, forgotPassword, resetPassword, getProfile, updateProfile };