import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import AppointmentCard from "../components/AppointmentCard";

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadAppointments() {
    setLoading(true);
    axiosClient
      .get("/appointments")
      .then(({ data }) => setAppointments(data))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(id) {
    await axiosClient.patch(`/appointments/${id}/status`, { status: "cancelled" });
    loadAppointments();
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">Mis citas</h1>
      {loading && <p>Cargando citas...</p>}
      <div className="space-y-4">
        {appointments.map((apt) => (
          <AppointmentCard key={apt.id} appointment={apt} onCancel={handleCancel} />
        ))}
      </div>
      {!loading && appointments.length === 0 && (
        <p className="text-slate-500">Aún no tienes citas agendadas.</p>
      )}
    </div>
  );
}
