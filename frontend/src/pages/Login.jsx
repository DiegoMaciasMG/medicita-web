import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-primary mb-6">Iniciar sesión</h2>

        {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</p>}

        <label className="block text-sm font-medium mb-1">Correo electrónico</label>
        <input
          type="email"
          required
          className="w-full border rounded-md px-3 py-2 mb-4 focus:outline-accent"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <label className="block text-sm font-medium mb-1">Contraseña</label>
        <input
          type="password"
          required
          className="w-full border rounded-md px-3 py-2 mb-6 focus:outline-accent"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white py-2.5 rounded-md font-medium hover:bg-primary-light transition disabled:opacity-50"
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="text-sm text-center mt-4 text-slate-500">
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="text-accent font-medium">
            Regístrate
          </Link>
        </p>

        <div className="mt-6 text-xs text-slate-400 border-t pt-3">
          <p className="font-medium mb-1">Cuentas de demostración (tras ejecutar `npm run seed`):</p>
          <p>Paciente: diego@example.com / Patient123!</p>
          <p>Médico: ana.lopez@medicita.com / Doctor123!</p>
        </div>
      </form>
    </div>
  );
}
