require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const holidayRoutes = require("./routes/holidayRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// --- Seguridad ---
app.use(helmet()); // cabeceras HTTP seguras
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 300, // límite de peticiones por IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use(express.json());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// --- Rutas ---
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "MediCita Web API", version: "1.1.1" });
});

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/holidays", holidayRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Recurso no encontrado" });
});

app.use(errorHandler);

module.exports = app;
