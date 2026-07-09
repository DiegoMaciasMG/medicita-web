const { User } = require("../models");
const { signToken } = require("../utils/jwt");

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password, role, specialty } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Nombre, correo y contraseña son obligatorios" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Ya existe una cuenta con ese correo" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === "doctor" ? "doctor" : "patient",
      specialty: role === "doctor" ? specialty : null,
    });

    const token = signToken({ id: user.id, role: user.role });

    return res.status(201).json({
      message: "Usuario registrado exitosamente",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Correo y contraseña son obligatorios" });
    }

    const user = await User.scope("withPassword").findOne({ where: { email } });
    if (!user || !(await user.validPassword(password))) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const token = signToken({ id: user.id, role: user.role });

    return res.json({
      message: "Inicio de sesión exitoso",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function me(req, res) {
  const { id, name, email, role, specialty } = req.user;
  res.json({ id, name, email, role, specialty });
}

module.exports = { register, login, me };
