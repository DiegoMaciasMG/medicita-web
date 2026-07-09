const sequelize = require("../config/database");
const User = require("./User");
const Appointment = require("./Appointment");

// Un médico (User con role='doctor') tiene muchas citas
User.hasMany(Appointment, { as: "doctorAppointments", foreignKey: "doctorId" });
Appointment.belongsTo(User, { as: "doctor", foreignKey: "doctorId" });

// Un paciente (User con role='patient') tiene muchas citas
User.hasMany(Appointment, { as: "patientAppointments", foreignKey: "patientId" });
Appointment.belongsTo(User, { as: "patient", foreignKey: "patientId" });

module.exports = {
  sequelize,
  User,
  Appointment,
};
