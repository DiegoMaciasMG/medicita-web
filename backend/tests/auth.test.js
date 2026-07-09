const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/models");

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe("Auth API", () => {
  const newUser = {
    name: "Paciente de Prueba",
    email: "paciente.test@medicita.com",
    password: "Password123!",
    role: "patient",
  };

  test("POST /api/auth/register registra un nuevo usuario y devuelve token", async () => {
    const res = await request(app).post("/api/auth/register").send(newUser);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe(newUser.email);
    expect(res.body.user).not.toHaveProperty("password");
  });

  test("POST /api/auth/register rechaza correo duplicado", async () => {
    const res = await request(app).post("/api/auth/register").send(newUser);
    expect(res.statusCode).toBe(409);
  });

  test("POST /api/auth/login con credenciales correctas devuelve token", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  test("POST /api/auth/login con contraseña incorrecta devuelve 401", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: newUser.email,
      password: "incorrecta",
    });

    expect(res.statusCode).toBe(401);
  });

  test("GET /api/auth/me requiere token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });

  test("GET /api/auth/me responde con datos del usuario autenticado", async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${login.body.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(newUser.email);
  });
});
