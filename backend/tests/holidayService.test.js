jest.mock("axios");
const axios = require("axios");
const { getPublicHolidays } = require("../src/services/holidayService");

describe("holidayService (integración con API de terceros Nager.Date)", () => {
  test("transforma correctamente la respuesta del servicio externo", async () => {
    axios.get.mockResolvedValue({
      data: [
        { date: "2026-01-01", localName: "Año Nuevo", name: "New Year's Day" },
        { date: "2026-02-05", localName: "Día de la Constitución", name: "Constitution Day" },
      ],
    });

    const result = await getPublicHolidays(2026, "MX");

    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining("/PublicHolidays/2026/MX"),
      expect.any(Object)
    );
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      date: "2026-01-01",
      localName: "Año Nuevo",
      name: "New Year's Day",
    });
  });

  test("propaga el error cuando el servicio externo falla", async () => {
    axios.get.mockRejectedValue(new Error("Timeout"));
    await expect(getPublicHolidays(2026, "MX")).rejects.toThrow("Timeout");
  });
});
