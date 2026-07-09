# Referencia de API — MediCita Web

Base URL local: `http://localhost:4000/api`

Todas las rutas protegidas requieren el header:
```
Authorization: Bearer <token_jwt>
```

## Autenticación

### `POST /auth/register`
Registra un nuevo usuario (paciente o médico).

**Body:**
```json
{
  "name": "Diego Macías",
  "email": "diego@example.com",
  "password": "Patient123!",
  "role": "patient",
  "specialty": "Cardiología"
}
```
`specialty` solo aplica cuando `role = "doctor"`.

**Respuesta 201:**
```json
{
  "message": "Usuario registrado exitosamente",
  "token": "eyJhbGciOi...",
  "user": { "id": 1, "name": "Diego Macías", "email": "diego@example.com", "role": "patient" }
}
```

### `POST /auth/login`
**Body:** `{ "email": "...", "password": "..." }`
**Respuesta 200:** igual estructura que register.

### `GET /auth/me` 🔒
Devuelve los datos del usuario autenticado.

## Médicos

### `GET /doctors` 🔒
Lista todos los usuarios con rol `doctor`.

**Respuesta 200:**
```json
[
  { "id": 2, "name": "Dra. Ana López", "email": "ana.lopez@medicita.com", "specialty": "Medicina General" }
]
```

## Citas

### `POST /appointments` 🔒 (solo pacientes)
**Body:**
```json
{ "doctorId": 2, "date": "2026-08-01", "time": "09:00", "reason": "Dolor de cabeza" }
```
**Respuesta 201:** objeto de la cita creada con `status: "pending"`.
**Errores:** `404` si el médico no existe · `409` si el horario ya está reservado.

### `GET /appointments` 🔒
Devuelve las citas del usuario autenticado:
- Paciente → sus propias citas.
- Médico → las citas asignadas a él.
- Admin → todas las citas.

### `PATCH /appointments/:id/status` 🔒
**Body:** `{ "status": "confirmed" | "cancelled" | "completed" | "pending" }`

Reglas de negocio:
- Un **médico** solo puede modificar citas donde él sea el médico asignado.
- Un **paciente** solo puede cancelar sus propias citas (no puede confirmarlas ni completarlas).
- Un **admin** puede modificar cualquier cita.

## Servicio de terceros — Días festivos

### `GET /holidays?year=2026&country=MX` 🔒
Consume internamente la API pública [Nager.Date](https://date.nager.at) y expone los días festivos del
país/año indicado. Si el servicio externo falla, responde `200` con `holidays: []` y un campo
`warning`, para no interrumpir la experiencia del usuario.

**Respuesta 200:**
```json
{
  "year": 2026,
  "country": "MX",
  "holidays": [
    { "date": "2026-01-01", "localName": "Año Nuevo", "name": "New Year's Day" }
  ]
}
```

## Códigos de estado utilizados

| Código | Significado |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado exitosamente |
| 400 | Datos de entrada inválidos |
| 401 | No autenticado / token inválido |
| 403 | Autenticado pero sin permisos suficientes |
| 404 | Recurso no encontrado |
| 409 | Conflicto (correo duplicado, horario ocupado) |
| 500 | Error interno del servidor |
