# 🏥 MediCita Web

Sistema web para la gestión de citas médicas en línea.
**Materia:** Desarrollo Web Integral (DWI) · **Grupo:** IDGS9C11 · **Alumno:** Diego Manuel Macías González

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Coverage](https://img.shields.io/badge/tests-16%20passing-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## 📋 Descripción

MediCita Web permite a **pacientes** registrarse, consultar médicos disponibles y reservar/cancelar
citas; y a **médicos** gestionar su agenda. Construido con arquitectura **React + Node.js/Express +
Sequelize**, siguiendo el modelo de branching **Git Flow** y una arquitectura en capas (MVC).

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS + React Router |
| Backend | Node.js 20 + Express + JWT + Sequelize |
| Base de datos | SQLite (desarrollo/pruebas) o MySQL 8 (producción) |
| Pruebas | Jest + Supertest (backend) · Vitest + Testing Library (frontend) |
| CI/CD | GitHub Actions |
| Servicio de terceros | [Nager.Date](https://date.nager.at) — API pública de días festivos |

## 🚀 Cómo abrir y ejecutar el proyecto (Visual Studio Code)

1. Descomprime el `.zip` y abre la carpeta `medicita-web` en VS Code:
   ```bash
   code medicita-web
   ```
2. Abre una terminal integrada en VS Code (`Ctrl+ñ` / `` Ctrl+` ``) y ejecuta:

   **Backend:**
   ```bash
   cd backend
   npm install
   npm run seed     # crea usuarios y datos de demostración
   npm run dev       # http://localhost:4000
   ```

   **Frontend** (en otra terminal):
   ```bash
   cd frontend
   npm install
   npm run dev        # http://localhost:5173
   ```
3. Abre `http://localhost:5173` en el navegador.

### Cuentas de demostración (tras `npm run seed`)
| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@medicita.com | Admin123! |
| Médico | ana.lopez@medicita.com | Doctor123! |
| Médico | carlos.ramirez@medicita.com | Doctor123! |
| Paciente | diego@example.com | Patient123! |

### Ejecutar pruebas
```bash
cd backend && npm test           # 12 pruebas (unitarias + integración)
cd frontend && npm test          # 4 pruebas de componentes
```

### Usar MySQL en lugar de SQLite
Edita `backend/.env`:
```
DB_DIALECT=mysql
DB_HOST=localhost
DB_NAME=medicita_web
DB_USER=root
DB_PASSWORD=tu_password
```

## 📂 Estructura del repositorio

```
medicita-web/
├── .github/workflows/       # CI/CD (lint, tests, build, release)
├── .husky/                  # Git hooks (lint + test antes de commit)
├── .gitflow                  # Configuración del modelo Git Flow
├── backend/                  # API REST (Node.js + Express + Sequelize)
│   ├── src/
│   │   ├── config/            # Conexión a base de datos
│   │   ├── controllers/       # Lógica de negocio (patrón MVC)
│   │   ├── middleware/        # Auth JWT, manejo de errores
│   │   ├── models/            # Entidades Sequelize
│   │   ├── routes/            # Definición de endpoints REST
│   │   ├── services/          # Integración con API de terceros
│   │   └── seed/              # Datos de demostración
│   └── tests/                 # Pruebas unitarias e integración (Jest)
├── frontend/                  # SPA (React + Vite + Tailwind)
│   └── src/
│       ├── api/                # Cliente Axios con interceptor JWT
│       ├── context/            # Estado global de sesión
│       ├── components/         # Componentes reutilizables
│       ├── pages/               # Vistas (Login, Dashboard, Citas...)
│       └── tests/               # Pruebas de componentes (Vitest)
└── docs/                       # Documentación técnica y de usuario
    ├── PLANIFICACION_AGIL.md
    ├── ARQUITECTURA.md
    ├── PRUEBAS.md
    ├── MANUAL_USUARIO.md
    ├── api-reference.md
    └── git-flow-guide.md
```

## 🔐 Seguridad implementada
- Contraseñas cifradas con **bcrypt** (hash + salt, nunca en texto plano).
- Autenticación **JWT** con expiración configurable.
- Autorización basada en roles (`patient`, `doctor`, `admin`) mediante middleware.
- Cabeceras HTTP seguras con **Helmet**.
- **Rate limiting** para mitigar ataques de fuerza bruta.
- **CORS** restringido al origen del frontend.
- Validaciones de entrada en modelos y controladores.

## 🌐 Servicios Web
- **Propio (REST):** endpoints `/api/auth`, `/api/doctors`, `/api/appointments`, `/api/holidays` — ver
  [docs/api-reference.md](docs/api-reference.md).
- **De terceros:** integración con **Nager.Date** (API pública de días festivos) consumida internamente
  por `/api/holidays` y mostrada en el calendario del panel.

## 🔗 Repositorio y despliegue
- Repositorio: https://github.com/DiegoMaciasMG/medicita-web
- Flujo de ramas: ver [docs/git-flow-guide.md](docs/git-flow-guide.md)
- Despliegue sugerido: Frontend → Vercel/Netlify · Backend → Railway/Render (variables en `.env`)

## 📚 Documentación completa
| Documento | Contenido |
|---|---|
| [PLANIFICACION_AGIL.md](docs/PLANIFICACION_AGIL.md) | Scrum: backlog, sprints, tablero |
| [ARQUITECTURA.md](docs/ARQUITECTURA.md) | Arquitectura en capas y patrones de diseño |
| [PRUEBAS.md](docs/PRUEBAS.md) | Esquema y resultados de pruebas |
| [MANUAL_USUARIO.md](docs/MANUAL_USUARIO.md) | Manual de usuario final |
| [api-reference.md](docs/api-reference.md) | Referencia de endpoints REST |
| [git-flow-guide.md](docs/git-flow-guide.md) | Guía de contribución con Git Flow |

## 📄 Licencia
MIT
