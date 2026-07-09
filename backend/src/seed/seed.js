require("dotenv").config();
const { sequelize, User, Appointment } = require("../models");

async function seed() {
  await sequelize.sync({ force: true });

  const admin = await User.create({
    name: "Admin Sistema",
    email: "admin@medicita.com",
    password: "Admin123!",
    role: "admin",
  });

  const doctor1 = await User.create({
    name: "Dra. Ana López",
    email: "ana.lopez@medicita.com",
    password: "Doctor123!",
    role: "doctor",
    specialty: "Medicina General",
  });

  const doctor2 = await User.create({
    name: "Dr. Carlos Ramírez",
    email: "carlos.ramirez@medicita.com",
    password: "Doctor123!",
    role: "doctor",
    specialty: "Pediatría",
  });

  const patient1 = await User.create({
    name: "Diego Macías",
    email: "diego@example.com",
    password: "Patient123!",
    role: "patient",
  });

  await Appointment.create({
    doctorId: doctor1.id,
    patientId: patient1.id,
    date: "2026-07-15",
    time: "10:00",
    reason: "Chequeo general",
    status: "confirmed",
  });

  console.log("✔ Datos de prueba insertados correctamente");
  console.log(`   admin@medicita.com / Admin123!`);
  console.log(`   ana.lopez@medicita.com / Doctor123!`);
  console.log(`   diego@example.com / Patient123!`);
  console.log(`(admin id: ${admin.id}, doctor2 id: ${doctor2.id})`);

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
