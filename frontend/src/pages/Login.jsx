import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <ShieldCheck size={38} />
          <div>
            <h1>SISAP-CERT</h1>
            <p>Gestion, seguimiento y certificacion de procesos.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="form-stack" autoComplete="off">
          <label>
            Correo
            <input
              type="email"
              name="sisap_correo"
              value={form.correo}
              onChange={(event) => setForm({ ...form, correo: event.target.value })}
              autoComplete="off"
              required
            />
          </label>
          <label>
            Contrasena
            <input
              type="password"
              name="sisap_password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              autoComplete="new-password"
              required
            />
          </label>
          {error && <p className="alert error">{error}</p>}
          <button className="primary" type="submit" disabled={loading}>
            {loading ? 'Validando...' : 'Iniciar sesion'}
          </button>
        </form>
      </section>
    </main>
  );
}
