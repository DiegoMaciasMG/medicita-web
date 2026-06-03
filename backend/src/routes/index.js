const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { authMiddleware, authorize } = require('../middleware/auth');

const authCtrl = require('../controllers/authController');
const citasCtrl = require('../controllers/citasController');
const adminCtrl = require('../controllers/adminController');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

// ─── Auth ──────────────────────────────────────────────────────────────────────
router.post('/auth/register', authLimiter, [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido.'),
  body('email').isEmail().withMessage('Correo inválido.').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.'),
], authCtrl.register);

router.post('/auth/login', authLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], authCtrl.login);

router.post('/auth/forgot-password', authLimiter,
  body('email').isEmail().normalizeEmail(),
  authCtrl.forgotPassword
);

router.post('/auth/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
], authCtrl.resetPassword);

router.get('/auth/profile', authMiddleware, authCtrl.getProfile);
router.put('/auth/profile', authMiddleware, authCtrl.updateProfile);

// ─── Médicos / Disponibilidad (paciente) ─────────────────────────────────────
router.get('/medicos', authMiddleware, citasCtrl.buscarMedicos);
router.get('/medicos/:id/disponibilidad', authMiddleware, citasCtrl.getDisponibilidad);

// ─── Especialidades ───────────────────────────────────────────────────────────
router.get('/especialidades', authMiddleware, adminCtrl.listarEspecialidades);

// ─── Citas ────────────────────────────────────────────────────────────────────
router.post('/citas', authMiddleware, authorize('paciente'), citasCtrl.agendarCita);
router.get('/citas/historial', authMiddleware, authorize('paciente'), citasCtrl.historialPaciente);
router.put('/citas/:id/reprogramar', authMiddleware, authorize('paciente'), citasCtrl.reprogramarCita);
router.delete('/citas/:id', authMiddleware, authorize('paciente', 'medico', 'admin'), citasCtrl.cancelarCita);

// ─── Médico (rol médico) ──────────────────────────────────────────────────────
router.get('/medico/agenda', authMiddleware, authorize('medico'), citasCtrl.agendaMedico);
router.post('/medico/notas/:citaId', authMiddleware, authorize('medico'), citasCtrl.registrarNota);
router.post('/medico/bloquear', authMiddleware, authorize('medico'), citasCtrl.bloquearHorario);
router.get('/medico/expediente/:pacienteId', authMiddleware, authorize('medico'), citasCtrl.expedientePaciente);

// ─── Admin ────────────────────────────────────────────────────────────────────
router.get('/admin/medicos', authMiddleware, authorize('admin'), adminCtrl.listarMedicos);
router.post('/admin/medicos', authMiddleware, authorize('admin'), adminCtrl.crearMedico);
router.patch('/admin/medicos/:id/toggle', authMiddleware, authorize('admin'), adminCtrl.toggleMedico);
router.post('/admin/horarios', authMiddleware, authorize('admin'), adminCtrl.setHorarios);
router.get('/admin/reportes', authMiddleware, authorize('admin'), adminCtrl.getReportes);

module.exports = router;