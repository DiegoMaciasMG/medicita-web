import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CalendarView from "../components/CalendarView";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-primary mb-1">Hola, {user?.name} 👋</h1>
      <p className="text-slate-500 mb-6">Panel general de MediCita Web</p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Link
            to="/doctors"
            className="block bg-white rounded-xl shadow p-5 border border-slate-100 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-primary">Buscar médicos</h3>
            <p className="text-sm text-slate-500">Consulta especialistas disponibles y agenda una cita.</p>
          </Link>

          <Link
            to="/appointments"
            className="block bg-white rounded-xl shadow p-5 border border-slate-100 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-primary">Mis citas</h3>
            <p className="text-sm text-slate-500">Revisa, confirma o cancela tus citas médicas.</p>
          </Link>
        </div>

        <CalendarView />
      </div>
    </div>
  );
}
