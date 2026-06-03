const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

/**
 * Middleware de autenticación JWT.
 * Verifica el token Bearer y adjunta req.user con id, rol, email.
 */
async function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de acceso requerido.' });
  }

  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Verificar que el usuario siga activo
    const [[user]] = await pool.query(
      'SELECT id, nombre, email, rol, activo FROM usuarios WHERE id = ?',
      [payload.id]
    );
    if (!user || !user.activo) {
      return res.status(401).json({ error: 'Usuario inactivo o no encontrado.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}

/**
 * Factory de middleware de autorización por rol.
 * @param {...string} roles - roles permitidos
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.rol)) {
      return res.status(403).json({ error: 'No tienes permiso para esta acción.' });
    }
    next();
  };
}

module.exports = { authMiddleware, authorize };