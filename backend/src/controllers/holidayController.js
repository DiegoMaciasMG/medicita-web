const { getPublicHolidays } = require("../services/holidayService");

// GET /api/holidays?year=2026&country=MX
async function holidays(req, res, next) {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const country = req.query.country || "MX";

    const data = await getPublicHolidays(year, country);
    res.json({ year, country, holidays: data });
  } catch (err) {
    // Si el servicio externo falla, no debe tumbar la app: se responde con lista vacía
    console.error("Error consultando servicio de terceros (Nager.Date):", err.message);
    res.status(200).json({ year: req.query.year, country: req.query.country, holidays: [], warning: "Servicio externo no disponible" });
  }
}

module.exports = { holidays };
