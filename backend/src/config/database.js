require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { testConnection } = require('./config/database');
const logger = require('./config/logger');
const routes = require('./routes');
const { scheduleReminders } = require('./config/scheduler');

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Seguridad ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Rate limiting global
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  message: { error: 'Demasiadas solicitudes, intenta más tarde.' },
}));

// ─── Parsers ─────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logger de requests ───────────────────────────────────────────────────────
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// ─── Rutas ───────────────────────────────────────────────────────────────────
app.use('/api', routes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ─── Manejo de errores ────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  logger.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

// ─── Inicio ───────────────────────────────────────────────────────────────────
async function start() {
  await testConnection();
  scheduleReminders();
  app.listen(PORT, () => {
    logger.info(`🏥 MediCita Web API corriendo en http://localhost:${PORT}`);
  });
}

start();