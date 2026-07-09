const { verifyToken } = require("../utils/jwt");
const { User } = require("../models");

/**
 * Verifica que la petición incluya un JWT válido en el header Authorization.
 * Formato esperado: "Authorization: Bearer <token>"
 */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token no proporcionado" });
    }

    const token = header.split(" ")[1];
    const decoded = verifyToken(token);

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Usuario no encontrado" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
}

/**
 * Restringe el acceso a una ruta según el rol del usuario autenticado.
 * Uso: authorize("admin", "doctor")
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "No tienes permisos para esta acción" });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
