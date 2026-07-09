require("dotenv").config();
const { Sequelize } = require("sequelize");

const dialect = process.env.DB_DIALECT || "sqlite";

let sequelize;

if (dialect === "mysql") {
  sequelize = new Sequelize(
    process.env.DB_NAME || "medicita_web",
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      dialect: "mysql",
      logging: false,
    }
  );
} else {
  // SQLite: ideal para desarrollo local y pruebas automatizadas, sin requerir
  // instalación de un servidor de base de datos.
  const storage =
    process.env.NODE_ENV === "test"
      ? ":memory:"
      : process.env.DB_STORAGE || "./database.sqlite";

  sequelize = new Sequelize({
    dialect: "sqlite",
    storage,
    logging: false,
  });
}

module.exports = sequelize;
