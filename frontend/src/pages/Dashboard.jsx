import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Calendar, Search, ClipboardList, Users, BarChart2, Stethoscope } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();

  const cards = {
    paciente: [
      { to: '/buscar-medicos', icon: Search, title: 'Buscar Médico', desc: 'Encuentra médicos por especialidad o nombre', color: 'bg-blue-50 text-blue-600' },
      { to: '/mis-citas', icon: ClipboardList, title: 'Mis Citas', desc: 'Consulta tu historial y próximas citas', color: 'bg-green-50 text-green-600' },
    ],
    medico: [
      { to: '/mi-agenda', icon: Calendar, title: 'Mi Agenda', desc: 'Revisa tus citas de la semana', color: 'bg-blue-50 text-blue-600' },
    ],
    admin: [
      { to: '/admin/medicos', icon: Users, title: 'Gestionar Médicos', desc: 'Registra y administra el equipo médico', color: 'bg-purple-50 text-purple-600' },
      { to: '/admin/reportes', icon: BarChart2, title: 'Reportes', desc: 'Estadísticas y análisis del sistema', color: 'bg-orange-50 text-orange-600' },
    ],
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-gray-800">
          Bienvenido, {user?.nombre?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1 capitalize">Panel de {user?.rol}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(cards[user?.rol] || []).map(({ to, icon: Icon, title, desc, color }) => (
          <Link key={to} to={to}
            className="card hover:shadow-md transition-shadow group">
            <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
            <p className="text-sm text-gray-500">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Info del sistema */}
      <div className="mt-8 p-5 bg-primary-50 border border-primary-100 rounded-xl flex items-start gap-4">
        <Stethoscope className="w-6 h-6 text-primary-500 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-medium text-primary-700">MediCita Web</p>
          <p className="text-sm text-primary-600 mt-0.5">
            Sistema de Gestión de Citas Médicas en Línea — ERS IEEE 830 | DWI_P1A4_IDGS9A11_MMG
          </p>
        </div>
      </div>
    </div>
  );
}