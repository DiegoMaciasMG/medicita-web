import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
    specialty: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-primary mb-6">Crear cuenta</h2>

        {error && <p className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</p>}

        <label className="block text-sm font-medium mb-1">Nombre completo</label>
        <input
          required
          className="w-full border rounded-md px-3 py-2 mb-4"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <label className="block text-sm font-medium mb-1">Correo electrónico</label>
        <input
          type="email"
          required
          className="w-full border rounded-md px-3 py-2 mb-4"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <label className="block text-sm font-medium mb-1">Contraseña</label>
        <input
          type="password"
          required
          minLength={6}
          className="w-full border rounded-md px-3 py-2 mb-4"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <label className="block text-sm font-medium mb-1">Tipo de cuenta</label>
        <select
          className="w-full border rounded-md px-3 py-2 mb-4"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="patient">Paciente</option>
          <option value="doctor">Médico</option>
        </select>

        {form.role === "doctor" && (
          <>
            <label className="block text-sm font-medium mb-1">Especialidad</label>
            <input
              className="w-full border rounded-md px-3 py-2 mb-4"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            />
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white py-2.5 rounded-md font-medium hover:bg-primary-light transition disabled:opacity-50"
        >
          {loading ? "Creando cuenta..." : "Registrarme"}
        </button>

        <p className="text-sm text-center mt-4 text-slate-500">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-accent font-medium">
            Inicia sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
