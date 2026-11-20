import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

export default function AdminLogin() {
  useDocumentMeta('Panel administrativo');

  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (status === 'authenticated') {
    return <Navigate to={location.state?.from || '/admin'} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="login">
      <div className="login__panel card card--cut">
        <img src="/brand/olympus-logo-oscuro.png" alt="Olympus Gym" width="190" height="105" />

        <div className="login__intro">
          <span className="label">Panel administrativo</span>
          <h1>Bienvenido de vuelta</h1>
          <p>Ingresa con tu correo para gestionar el sitio.</p>
        </div>

        <form className="login__form" onSubmit={submit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="admin-email">
              Correo
            </label>
            <input
              id="admin-email"
              className="input"
              type="email"
              autoComplete="username"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="admin@olympusgym.com"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="admin-password">
              Contrasena
            </label>
            <input
              id="admin-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="********"
              required
            />
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <button type="submit" className="btn btn--block btn--lg" disabled={sending}>
            {sending ? (
              <>
                <span className="spinner" />
                Entrando...
              </>
            ) : (
              <>
                Entrar
                <Icon name="flecha" size={18} />
              </>
            )}
          </button>
        </form>

        <Link to="/" className="login__back">
          <Icon name="flechaIzq" size={16} />
          Volver al sitio
        </Link>
      </div>
    </main>
  );
}
