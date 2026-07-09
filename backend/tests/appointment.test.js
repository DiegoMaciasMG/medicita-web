const request = require("supertest");
const app = require("../src/app");
const { sequelize, User } = require("../src/models");

let patientToken;
let doctorId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const doctor = await User.create({
    name: "Dra. Prueba",
    email: "doctora.test@medicita.com",
    password: "Password123!",
    role: "doctor",
    specialty: "Cardiología",
  });
  doctorId = doctor.id;

  const registerRes = await request(app).post("/api/auth/register").send({
    name: "Paciente Citas",
    email: "paciente.citas@medicita.com",
    password: "Password123!",
    role: "patient",
  });
  patientToken = registerRes.body.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe("Appointments API", () => {
  test("POST /api/appointments crea una cita cuando el horario está libre", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${patientToken}`)
      .send({ doctorId, date: "2026-08-01", time: "09:00", reason: "Dolor de cabeza" });

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe("pending");
  });

  test("POST /api/appointments rechaza doble reserva en el mismo horario", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${patientToken}`)
      .send({ doctorId, date: "2026-08-01", time: "09:00", reason: "Otra consulta" });

    expect(res.statusCode).toBe(409);
  });

  test("GET /api/appointments requiere autenticación", async () => {
    const res = await request(app).get("/api/appointments");
    expect(res.statusCode).toBe(401);
  });

  test("GET /api/appointments devuelve solo las citas del paciente autenticado", async () => {
    const res = await request(app)
      .get("/api/appointments")
      .set("Authorization", `Bearer ${patientToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
