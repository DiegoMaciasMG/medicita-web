# Esquema y Resultados de Pruebas — MediCita Web

## 1. Esquema de pruebas seleccionado

Se adoptó una estrategia mixta de **pruebas unitarias** y **pruebas de integración**, priorizando los
flujos críticos de negocio (autenticación, agenda de citas) y la integración con el servicio de terceros.

| Nivel | Herramienta (backend) | Herramienta (frontend) |
|---|---|---|
| Unitarias | Jest (mocks con `jest.mock`) | Vitest |
| Integración (API) | Jest + Supertest (peticiones HTTP reales contra Express, DB SQLite en memoria) | — |
| Componentes UI | — | Vitest + React Testing Library |

Justificación: Supertest permite probar los endpoints REST de punta a punta (petición HTTP → middleware
→ controlador → base de datos → respuesta) sin necesidad de levantar un servidor real, usando una base
de datos SQLite en memoria (`:memory:`) que se reinicia en cada suite de pruebas.

## 2. Casos de prueba — Backend (`backend/tests`)

### `auth.test.js` — Autenticación
| Caso | Resultado esperado |
|---|---|
| Registro de nuevo usuario | 201 + token JWT devuelto, contraseña nunca expuesta |
| Registro con correo duplicado | 409 Conflict |
| Login con credenciales correctas | 200 + token JWT |
| Login con contraseña incorrecta | 401 Unauthorized |
| `GET /api/auth/me` sin token | 401 Unauthorized |
| `GET /api/auth/me` con token válido | 200 + datos del usuario |

### `appointment.test.js` — Agenda de citas
| Caso | Resultado esperado |
|---|---|
| Crear cita en horario disponible | 201 + estado `pending` |
| Crear cita en horario ya reservado | 409 Conflict (evita doble reserva) |
| Listar citas sin autenticación | 401 Unauthorized |
| Listar citas del paciente autenticado | 200 + arreglo con al menos 1 cita |

### `holidayService.test.js` — Integración con API de terceros (Nager.Date)
| Caso | Resultado esperado |
|---|---|
| Transformación correcta de la respuesta externa | Datos mapeados a formato interno `{date, localName, name}` |
| Propagación de error cuando el servicio externo falla | El error se propaga para que el controlador lo maneje sin tumbar la app |

## 3. Casos de prueba — Frontend (`frontend/src/tests`)

| Archivo | Caso | Resultado esperado |
|---|---|---|
| `Login.test.jsx` | Renderizado del formulario | Se muestran los campos correo/contraseña |
| `Login.test.jsx` | Interacción con los campos | El valor ingresado se refleja en el input |
| `AppointmentCard.test.jsx` | Renderizado de la tarjeta de cita | Se muestra médico, fecha y estado |
| `AppointmentCard.test.jsx` | Botón "Cancelar" | Se invoca `onCancel` con el ID correcto |

## 4. Resultados obtenidos (ejecución real)

### Backend — `npm run test:coverage`
```
Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
Snapshots:   0 total
```

Cobertura de statements por módulo (resumen):

| Módulo | % Statements |
|---|---|
| src/routes (todas) | 100% |
| src/models | 90.47% |
| src/services (holidayService) | 100% |
| src/utils (jwt) | 100% |
| src/controllers | 54.87% |
| src/middleware | 65.38% |
| **Total del proyecto** | **65.25%** |

> Nota: la cobertura de `server.js` es 0% de forma intencional, ya que ese archivo levanta el servidor
> HTTP real y no se ejecuta durante las pruebas (se prueba `app.js` directamente vía Supertest).

### Frontend — `npm run test`
```
Test Files  2 passed (2)
     Tests  4 passed (4)
```

## 5. Cómo ejecutar las pruebas

```bash
# Backend
cd backend
npm test                 # ejecución simple
npm run test:coverage     # con reporte de cobertura

# Frontend
cd frontend
npm test
```

## 6. Pruebas manuales / funcionales realizadas

Adicionalmente a las pruebas automatizadas, se validó manualmente el flujo completo de usuario:

1. Registro de un paciente nuevo → redirección automática al panel.
2. Registro de un médico con especialidad → aparece en el listado de médicos.
3. Reserva de una cita → aparece en "Mis citas" con estado "Pendiente".
4. Intento de reservar el mismo horario dos veces → error controlado mostrado en la interfaz.
5. Cancelación de una cita propia → cambia visualmente a estado "Cancelada".
6. Cierre de sesión → redirección a login y bloqueo de rutas privadas.
7. Consulta del calendario de días festivos → datos obtenidos correctamente desde la API de terceros a
   través del endpoint propio `/api/holidays`.
