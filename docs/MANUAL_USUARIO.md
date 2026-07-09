# Manual de Usuario — MediCita Web

## 1. Introducción
MediCita Web es una plataforma que permite reservar citas médicas en línea de forma sencilla y segura.
Este manual explica cómo utilizar el sistema tanto para pacientes como para médicos.

## 2. Crear una cuenta

1. Ingresa a la aplicación y haz clic en **"Registrarse"**.
2. Completa tu nombre, correo electrónico y contraseña (mínimo 6 caracteres).
3. Selecciona el tipo de cuenta:
   - **Paciente:** para agendar citas.
   - **Médico:** para gestionar tu agenda (indica tu especialidad).
4. Haz clic en **"Registrarme"**. Serás dirigido automáticamente al panel principal.

## 3. Iniciar sesión

1. Ingresa tu correo y contraseña en la pantalla de **"Iniciar sesión"**.
2. Si los datos son correctos, accederás al **Panel principal**.

> Si olvidaste tu contraseña, contacta al administrador del sistema (esta versión no incluye
> recuperación automática de contraseña).

## 4. Panel principal (Dashboard)
Desde el panel puedes:
- Acceder rápidamente a **"Buscar médicos"** y **"Mis citas"**.
- Consultar el **calendario de días festivos** del año en curso (información obtenida de un servicio
  externo, útil para evitar agendar en fechas no laborables).

## 5. Agendar una cita (pacientes)

1. Ve a **"Médicos"** en el menú superior.
2. Elige el médico deseado según su especialidad y haz clic en **"Agendar cita"**.
3. Selecciona **fecha**, **hora** y describe brevemente el **motivo de consulta**.
4. Haz clic en **"Confirmar cita"**.
5. La cita aparecerá en **"Mis citas"** con estado **"Pendiente"** hasta que el médico la confirme.

> Si el horario elegido ya está ocupado para ese médico, el sistema mostrará un mensaje de error y no
> permitirá la doble reserva.

## 6. Consultar y cancelar citas

1. Ve a **"Mis citas"**.
2. Verás cada cita con su médico, fecha, hora, motivo y estado:
   - 🟡 **Pendiente** — aún no confirmada por el médico.
   - 🟢 **Confirmada** — aceptada por el médico.
   - 🔴 **Cancelada**.
   - ⚪ **Completada**.
3. Para cancelar una cita pendiente o confirmada, haz clic en **"Cancelar"** junto a la cita.

## 7. Gestión de agenda (médicos)

1. Al iniciar sesión como médico, en **"Mis citas"** verás las citas que los pacientes te han asignado.
2. Puedes cambiar el estado de una cita (confirmar, completar o cancelar) según corresponda.
3. Los pacientes serán notificados del cambio de estado la próxima vez que consulten sus citas.

## 8. Cerrar sesión
Haz clic en **"Cerrar sesión"** en la esquina superior derecha. Esto eliminará tu sesión del navegador
de forma segura.

## 9. Preguntas frecuentes

**¿Puedo tener una cuenta de paciente y otra de médico con el mismo correo?**
No, cada correo electrónico solo puede asociarse a una cuenta.

**¿Qué pasa si el calendario de días festivos no carga?**
El sistema seguirá funcionando con normalidad; solo no se mostrará la información de festivos hasta que
el servicio externo esté disponible nuevamente.

**¿Mis datos están seguros?**
Sí. Las contraseñas se almacenan cifradas (nunca en texto plano) y toda la comunicación entre el
navegador y el servidor utiliza tokens de sesión seguros con expiración automática.

## 10. Soporte
Para dudas técnicas sobre este proyecto académico, contactar al alumno responsable: Diego Manuel Macías
González — Grupo IDGS9C11.
