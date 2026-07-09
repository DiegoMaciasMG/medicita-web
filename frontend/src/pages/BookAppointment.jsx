import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function BookAppointment() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const doctor = state?.doctor;

  const [form, setForm] = useState({ date: "", time: "", reason: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!doctor) {
    return (
      <div className="p-6 text-center">
        <p className="mb-4">Selecciona primero un médico desde la lista.</p>
        <button onClick={() => navigate("/doctors")} className="text-accent underline">
          Ver médicos
        </button>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axiosClient.post("/appointments", { doctorId: doctor.id, ...form });
      navigate("/appointments");
    } catch (err) {
      setError(err.response?.data?.message || "No fue posible agendar la cita");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold text-primary mb-1">Agendar cita</h1>
      <p className="text-slate-500 mb-6">
        Con {doctor.name} — {doctor.specialty}
      </p>

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-xl p-6 space-y-4">
        {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded">{error}</p>}

        <div>
          <label className="block text-sm font-medium mb-1">Fecha</label>
          <input
            type="date"
            required
            className="w-full border rounded-md px-3 py-2"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Hora</label>
          <input
            type="time"
            required
            className="w-full border rounded-md px-3 py-2"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Motivo de consulta</label>
          <textarea
            className="w-full border rounded-md px-3 py-2"
            rows={3}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white py-2.5 rounded-md font-medium hover:bg-primary-light transition disabled:opacity-50"
        >
          {loading ? "Agendando..." : "Confirmar cita"}
        </button>
      </form>
    </div>
  );
}
