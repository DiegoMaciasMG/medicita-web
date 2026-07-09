import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function CalendarView() {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const year = new Date().getFullYear();

  useEffect(() => {
    axiosClient
      .get(`/holidays?year=${year}&country=MX`)
      .then(({ data }) => setHolidays(data.holidays || []))
      .catch(() => setHolidays([]))
      .finally(() => setLoading(false));
  }, [year]);

  return (
    <div className="bg-white rounded-xl shadow p-5 border border-slate-100">
      <h3 className="font-semibold text-primary mb-3">
        Días festivos {year} (no laborables)
      </h3>
      <p className="text-xs text-slate-400 mb-3">
        Fuente: servicio externo Nager.Date, consumido a través de nuestra API propia
        <code className="mx-1 bg-slate-100 px-1 rounded">/api/holidays</code>.
      </p>
      {loading && <p className="text-sm text-slate-500">Cargando...</p>}
      {!loading && holidays.length === 0 && (
        <p className="text-sm text-slate-500">No se pudo obtener la información en este momento.</p>
      )}
      <ul className="space-y-1 max-h-56 overflow-y-auto">
        {holidays.map((h) => (
          <li key={h.date} className="text-sm flex justify-between border-b border-slate-50 py-1">
            <span>{h.localName}</span>
            <span className="text-slate-400">{h.date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
