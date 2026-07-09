const axios = require("axios");

// Servicio de terceros: Nager.Date (https://date.nager.at) — API pública y gratuita
// que expone los días festivos oficiales por país. Se usa para bloquear la reserva
// de citas en días no laborables y mostrarlos en el calendario del frontend.
const BASE_URL = "https://date.nager.at/api/v3";

async function getPublicHolidays(year = new Date().getFullYear(), countryCode = "MX") {
  const { data } = await axios.get(`${BASE_URL}/PublicHolidays/${year}/${countryCode}`, {
    timeout: 5000,
  });
  return data.map((h) => ({
    date: h.date,
    localName: h.localName,
    name: h.name,
  }));
}

module.exports = { getPublicHolidays };
