import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="bg-primary text-white px-6 py-4 flex items-center justify-between shadow">
      <Link to="/" className="text-xl font-bold tracking-tight">
        MediCita Web
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            <Link to="/dashboard" className="hover:text-accent">Panel</Link>
            <Link to="/doctors" className="hover:text-accent">Médicos</Link>
            <Link to="/appointments" className="hover:text-accent">Mis Citas</Link>
            <span className="opacity-80">{user.name} ({user.role})</span>
            <button
              onClick={handleLogout}
              className="bg-accent hover:bg-white hover:text-primary transition px-3 py-1.5 rounded-md font-medium"
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-accent">Iniciar sesión</Link>
            <Link
              to="/register"
              className="bg-accent hover:bg-white hover:text-primary transition px-3 py-1.5 rounded-md font-medium"
            >
              Registrarse
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
