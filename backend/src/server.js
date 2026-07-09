const app = require("./app");
const { sequelize } = require("./models");

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log("✔ Conexión a la base de datos establecida");

    await sequelize.sync(); // en producción se recomienda usar migraciones
    console.log("✔ Modelos sincronizados");

    app.listen(PORT, () => {
      console.log(`🚀 MediCita Web API corriendo en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("✘ No fue posible iniciar el servidor:", err);
    process.exit(1);
  }
}

start();
