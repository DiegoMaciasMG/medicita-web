# Planificación Ágil — MediCita Web

## Metodología seleccionada: Scrum

Se seleccionó **Scrum** como metodología ágil dado que MediCita Web tiene un alcance dividido en
módulos funcionales bien definidos (autenticación, agenda, notificaciones, reportes), un equipo pequeño
(4–6 desarrolladores) y la necesidad de entregas incrementales evaluables cada dos semanas.

- **Duración de Sprint:** 2 semanas
- **Roles:** Product Owner (docente/cliente académico), Scrum Master (Lead Dev), Equipo de desarrollo
- **Ceremonias:** Sprint Planning, Daily Standup (async), Sprint Review, Retrospectiva

## Product Backlog

| ID | Historia de Usuario | Prioridad | Puntos |
|----|---|---|---|
| HU-01 | Como paciente quiero registrarme y crear una cuenta para acceder al sistema | Alta | 3 |
| HU-02 | Como usuario quiero iniciar sesión de forma segura con JWT | Alta | 3 |
| HU-03 | Como paciente quiero ver la lista de médicos disponibles con su especialidad | Alta | 3 |
| HU-04 | Como paciente quiero agendar una cita con un médico en una fecha/hora disponible | Alta | 5 |
| HU-05 | Como paciente quiero ver y cancelar mis citas agendadas | Alta | 3 |
| HU-06 | Como médico quiero ver mi agenda de citas asignadas | Media | 3 |
| HU-07 | Como médico quiero confirmar o completar una cita | Media | 2 |
| HU-08 | Como paciente quiero ver los días festivos para no agendar en fechas no laborables | Media | 2 |
| HU-09 | Como administrador del sistema quiero que las contraseñas estén cifradas | Alta | 2 |
| HU-10 | Como equipo de desarrollo quiero un pipeline de CI/CD que valide cada cambio | Media | 3 |
| HU-11 | Como equipo de QA quiero pruebas automatizadas de los endpoints críticos | Alta | 5 |
| HU-12 | Como docente/revisor quiero documentación técnica y manual de usuario | Media | 3 |

**Total estimado:** 37 puntos de historia

## Sprints

### Sprint 1 — Fundamentos y Autenticación (2 semanas)
**Objetivo del sprint:** Tener un sistema funcional de registro/login seguro y la base del proyecto.

| Tarea | Responsable | Estado |
|---|---|---|
| Inicialización del repositorio (Git Flow, ESLint, Husky) | Lead Dev | ✅ Hecho |
| Modelo de datos User (roles: patient/doctor/admin) | Dev #1 | ✅ Hecho |
| Endpoint `POST /api/auth/register` con hash bcrypt | Dev #1 | ✅ Hecho |
| Endpoint `POST /api/auth/login` con JWT | Dev #1 | ✅ Hecho |
| Middleware de autenticación y autorización por rol | Lead Dev | ✅ Hecho |
| Pantallas de Login y Registro (React) | Dev #2 | ✅ Hecho |
| Pruebas unitarias/integración de autenticación | Dev #3 | ✅ Hecho |

### Sprint 2 — Agenda de Citas
**Objetivo del sprint:** Permitir a pacientes reservar citas y a médicos gestionarlas.

| Tarea | Responsable | Estado |
|---|---|---|
| Modelo de datos Appointment + asociaciones | Dev #1 | ✅ Hecho |
| Endpoint de listado de médicos `GET /api/doctors` | Dev #2 | ✅ Hecho |
| Endpoint de creación de citas con validación de horario | Dev #1 | ✅ Hecho |
| Endpoint de listado/actualización de estado de citas | Dev #1 | ✅ Hecho |
| Pantallas: Médicos, Agendar cita, Mis citas | Dev #2 | ✅ Hecho |
| Pruebas de integración del flujo de citas | Dev #3 | ✅ Hecho |

### Sprint 3 — Integraciones, Seguridad y Documentación
**Objetivo del sprint:** Integrar servicio de terceros, reforzar seguridad, documentar y desplegar.

| Tarea | Responsable | Estado |
|---|---|---|
| Integración con API de terceros (Nager.Date — días festivos) | Dev #2 | ✅ Hecho |
| Helmet, rate limiting, CORS restringido | Lead Dev | ✅ Hecho |
| Pipeline CI/CD con GitHub Actions | Lead Dev | ✅ Hecho |
| Documentación técnica (arquitectura, pruebas) | Dev #3 | ✅ Hecho |
| Manual de usuario | Dev #3 | ✅ Hecho |
| Preparación de release v1.1.0 y despliegue | Lead Dev | ✅ Hecho |

## Tablero Kanban (estado al cierre del proyecto)

```
┌───────────────┬───────────────┬───────────────┬───────────────┐
│   Backlog     │  En progreso  │  En revisión  │  Terminado    │
├───────────────┼───────────────┼───────────────┼───────────────┤
│ Reportes PDF  │               │               │ HU-01..HU-12  │
│ (Sprint 4,    │               │               │ (37/37 pts)   │
│ fuera de      │               │               │               │
│ alcance)      │               │               │               │
└───────────────┴───────────────┴───────────────┴───────────────┘
```

## Definition of Done (DoD)
Una historia se considera terminada cuando:
1. El código cumple con el linting configurado (ESLint).
2. Cuenta con pruebas automatizadas que pasan en CI.
3. Fue revisada y aprobada mediante Pull Request (mínimo 1 reviewer).
4. Está documentada (README, api-reference o manual de usuario según aplique).
5. Fue integrada a `develop` sin romper el pipeline de CI/CD.
