import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Bienvenido, ${user.nombre.split(' ')[0]}`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Credenciales inválidas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-primary-500 p-12 text-white">
        <div className="flex items-center gap-3">
          <Stethoscope className="w-8 h-8" />
          <span className="font-display text-2xl font-semibold">MediCita Web</span>
        </div>
        <div>
          <h2 className="text-3xl font-display font-semibold leading-snug mb-4">
            Tu salud,<br />gestionada con tecnología.
          </h2>
          <p className="text-primary-100 text-sm leading-relaxed">
            Sistema de gestión de citas médicas para clínicas y consultorios. Agenda, consulta y administra de forma eficiente.
          </p>
        </div>
        <p className="text-primary-200 text-xs">MediCita Web © 2026 — DWI_P1A4_IDGS9A11_MMG</p>
      </div>

      {/* Formulario */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Stethoscope className="w-6 h-6 text-primary-500" />
            <span className="font-display font-semibold text-primary-500 text-xl">MediCita Web</span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-gray-800 mb-1">Iniciar sesión</h1>
          <p className="text-gray-500 text-sm mb-8">Ingresa tus credenciales para continuar.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Correo electrónico</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" required value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-10" placeholder="usuario@correo.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={show ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10" placeholder="••••••••" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-primary-500 hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-primary-500 font-medium hover:underline">Regístrate</Link>
          </p>

          {/* Credenciales de prueba */}
          <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
            <p className="font-semibold mb-1">Credenciales de prueba:</p>
            <p>Admin: admin@medicita.com</p>
            <p>Médico: doctor@medicita.com</p>
            <p>Paciente: paciente@medicita.com</p>
            <p className="mt-1 text-amber-600">Contraseña ver seed.sql</p>
          </div>
        </div>
      </div>
    </div>
  );
}