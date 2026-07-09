# Arquitectura de Software y Patrones de Diseño — MediCita Web

## 1. Arquitectura general

MediCita Web sigue una **arquitectura cliente-servidor desacoplada**, dividida en dos aplicaciones
independientes que se comunican mediante una API REST:

```
┌─────────────────────┐        HTTPS / JSON        ┌──────────────────────┐
│   Frontend (SPA)     │  ─────────────────────────▶ │   Backend (API REST) │
│  React + Vite +      │ ◀───────────────────────────  │  Node.js + Express   │
│  TailwindCSS          │                              │  + Sequelize         │
└─────────────────────┘                              └──────────┬───────────┘
                                                                  │
                                                     ┌────────────┴────────────┐
                                                     │  Base de datos (SQLite/  │
                                                     │  MySQL)                  │
                                                     └──────────────────────────┘
                                                                  │
                                                     ┌────────────┴────────────┐
                                                     │ API de terceros:         │
                                                     │ Nager.Date (festivos)    │
                                                     └──────────────────────────┘
```

Esta separación permite:
- Escalar frontend y backend de forma independiente.
- Desplegar en distintas plataformas (frontend en Vercel/Netlify, backend en Railway/Render).
- Reutilizar la API REST desde otros clientes futuros (app móvil, integraciones).

## 2. Arquitectura en capas del backend (patrón MVC adaptado)

El backend implementa una variante del patrón **Modelo-Vista-Controlador**, sin "vista" tradicional
(la "vista" es el JSON de respuesta consumido por el frontend):

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| **Rutas** | `src/routes` | Define los endpoints HTTP y aplica middleware (auth, roles) |
| **Controladores** | `src/controllers` | Orquestan la lógica de negocio y arman la respuesta HTTP |
| **Servicios** | `src/services` | Encapsulan integraciones externas (ej. API de terceros) |
| **Modelos** | `src/models` | Definen las entidades y su mapeo a la base de datos (Sequelize ORM) |
| **Middleware** | `src/middleware` | Autenticación, autorización y manejo centralizado de errores |

**Justificación:** esta separación por responsabilidades facilita las pruebas unitarias (se puede probar
un controlador simulando el modelo), mejora la mantenibilidad y permite que distintos desarrolladores
trabajen en paralelo sobre distintas capas sin conflictos frecuentes — alineado con el trabajo en equipo
de 4-6 desarrolladores descrito en la planificación ágil.

## 3. Patrones de diseño aplicados

### 3.1 Repository / Active Record (vía Sequelize ORM)
Los modelos (`User`, `Appointment`) encapsulan el acceso a datos y las reglas de validación (por ejemplo,
el hash de contraseña se aplica automáticamente en un hook `beforeCreate`). Esto evita que la lógica de
persistencia esté dispersa en los controladores.

### 3.2 Middleware Chain (Chain of Responsibility)
Express procesa cada petición a través de una cadena de middlewares (`helmet` → `cors` → `rateLimit` →
`authenticate` → `authorize` → controlador). Cada eslabón tiene una única responsabilidad y puede
añadirse/removerse sin afectar a los demás.

### 3.3 Singleton (conexión a base de datos)
`src/config/database.js` crea una única instancia de `Sequelize` que se reutiliza en toda la aplicación,
evitando múltiples conexiones concurrentes innecesarias.

### 3.4 Strategy (selección de dialecto de base de datos)
La configuración de base de datos permite alternar entre `sqlite` y `mysql` mediante una variable de
entorno (`DB_DIALECT`), sin cambiar el resto del código de la aplicación — el mismo contrato (Sequelize)
se cumple independientemente del motor subyacente.

### 3.5 Adapter (servicio de terceros)
`src/services/holidayService.js` actúa como adaptador entre la API externa de Nager.Date y el resto de
la aplicación: transforma la respuesta externa a un formato propio y aísla el resto del sistema de
cambios en la API de terceros.

### 3.6 Context Provider (frontend)
El frontend utiliza el patrón **Provider** de React (`AuthContext`) para exponer el estado de sesión
(usuario autenticado, funciones `login`/`logout`) a toda la aplicación sin necesidad de pasar props
manualmente por cada componente (evita el "prop drilling").

### 3.7 Higher-Order Component / Route Guard
`PrivateRoute` implementa el patrón de **Guardia de rutas**, redirigiendo a `/login` a cualquier usuario
no autenticado que intente acceder a rutas protegidas del panel.

## 4. Frameworks seleccionados y justificación

| Framework | Justificación |
|---|---|
| **React 18** | Ecosistema maduro, curva de aprendizaje adecuada para el equipo, ideal para SPA con estado complejo (citas, calendario) |
| **Vite** | Arranque y HMR (hot module reload) mucho más rápidos que Create React App, estándar actual de la industria |
| **TailwindCSS** | Permite un diseño consistente y responsivo sin escribir CSS extenso, acelera el desarrollo en equipo |
| **Express** | Minimalista, flexible, con el ecosistema de middleware más amplio de Node.js |
| **Sequelize** | ORM maduro que soporta múltiples motores (SQLite/MySQL/Postgres) sin cambiar el código de los modelos |
| **JWT (jsonwebtoken)** | Estándar para autenticación stateless en APIs REST, evita sesiones en servidor |

## 5. Requerimientos no funcionales cubiertos

- **Seguridad:** cifrado de contraseñas (bcrypt), JWT con expiración, cabeceras seguras (Helmet), rate
  limiting, CORS restringido.
- **Mantenibilidad:** arquitectura en capas, linting (ESLint/Prettier), commits convencionales validados
  con Commitlint + Husky.
- **Disponibilidad ante fallos externos:** si la API de terceros (Nager.Date) no responde, el endpoint
  propio `/api/holidays` responde con una lista vacía y una advertencia, sin afectar el resto del sistema.
- **Escalabilidad:** separación frontend/backend permite escalar cada capa de forma independiente.
- **Portabilidad:** uso de SQLite por defecto permite ejecutar el proyecto sin instalar un servidor de
  base de datos, facilitando la evaluación académica; MySQL queda disponible para producción.
