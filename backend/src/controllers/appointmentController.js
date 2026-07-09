const { Appointment, User } = require("../models");

// POST /api/appointments  (paciente reserva una cita)
async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, time, reason } = req.body;

    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: "doctorId, date y time son obligatorios" });
    }

    const doctor = await User.findOne({ where: { id: doctorId, role: "doctor" } });
    if (!doctor) {
      return res.status(404).json({ message: "Médico no encontrado" });
    }

    // Evita doble reserva en el mismo horario para el mismo médico
    const conflict = await Appointment.findOne({
      where: { doctorId, date, time, status: ["pending", "confirmed"] },
    });
    if (conflict) {
      return res.status(409).json({ message: "Ese horario ya está reservado" });
    }

    const appointment = await Appointment.create({
      doctorId,
      patientId: req.user.id,
      date,
      time,
      reason,
      status: "pending",
    });

    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
}

// GET /api/appointments (según el rol: paciente ve las suyas, médico ve las suyas, admin ve todas)
async function listAppointments(req, res, next) {
  try {
    let where = {};
    if (req.user.role === "patient") where = { patientId: req.user.id };
    if (req.user.role === "doctor") where = { doctorId: req.user.id };

    const appointments = await Appointment.findAll({
      where,
      include: [
        { model: User, as: "doctor", attributes: ["id", "name", "specialty"] },
        { model: User, as: "patient", attributes: ["id", "name", "email"] },
      ],
      order: [
        ["date", "ASC"],
        ["time", "ASC"],
      ],
    });

    res.json(appointments);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/appointments/:id/status  (médico/admin confirma, cancela o completa)
async function updateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const valid = ["pending", "confirmed", "cancelled", "completed"];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: "Estado inválido" });
    }

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({ message: "Cita no encontrada" });
    }

    if (
      req.user.role === "doctor" &&
      appointment.doctorId !== req.user.id
    ) {
      return res.status(403).json({ message: "No puedes modificar citas de otro médico" });
    }

    if (
      req.user.role === "patient" &&
      !(appointment.patientId === req.user.id && status === "cancelled")
    ) {
      return res.status(403).json({ message: "Los pacientes solo pueden cancelar sus propias citas" });
    }

    appointment.status = status;
    await appointment.save();

    res.json(appointment);
  } catch (err) {
    next(err);
  }
}

module.exports = { createAppointment, listAppointments, updateStatus };
