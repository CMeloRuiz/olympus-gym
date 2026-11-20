import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminUIProvider } from './components/AdminUI.jsx';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'panel', end: true },
  { to: '/admin/productos', label: 'Productos', icon: 'caja' },
  { to: '/admin/categorias', label: 'Categorias', icon: 'etiqueta' },
  { to: '/admin/planes', label: 'Planes', icon: 'grafico' },
  { to: '/admin/novedades', label: 'Jornadas', icon: 'megafono' },
  { to: '/admin/testimonios', label: 'Testimonios', icon: 'comentario' },
  { to: '/admin/pedidos', label: 'Pedidos', icon: 'carrito' },
  { to: '/admin/ajustes', label: 'Ajustes del sitio', icon: 'ajustes' },
  { to: '/admin/cuenta', label: 'Mi cuenta', icon: 'usuario' },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const signOut = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <AdminUIProvider>
      <div className={`admin${open ? ' admin--menu-open' : ''}`}>
        <aside className="admin__sidebar">
          <div className="admin__brand">
            <img src="/brand/olympus-logo-oscuro.png" alt="Olympus Gym" width="130" height="72" />
          </div>

          <nav className="admin__nav" aria-label="Secciones del panel">
            <ul>
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end}>
                    <Icon name={item.icon} size={19} />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="admin__sidebar-foot">
            <a href="/" target="_blank" rel="noreferrer noopener" className="admin__site-link">
              <Icon name="flecha" size={16} />
              Ver el sitio
            </a>
          </div>
        </aside>

        <button
          type="button"
          className="admin__overlay"
          onClick={() => setOpen(false)}
          aria-label="Cerrar menu"
        />

        <div className="admin__main">
          <header className="admin__topbar">
            <button
              type="button"
              className="admin__burger"
              onClick={() => setOpen((value) => !value)}
              aria-label="Abrir menu del panel"
              aria-expanded={open}
            >
              <Icon name={open ? 'cerrar' : 'menu'} size={22} />
            </button>

            <span className="admin__topbar-title">Panel Olympus</span>

            <div className="admin__user">
              <span className="admin__avatar" aria-hidden="true">
                {(admin?.name || 'A').charAt(0)}
              </span>
              <span className="admin__user-info">
                <strong>{admin?.name}</strong>
                <small>{admin?.email}</small>
              </span>
              <button type="button" className="admin__logout" onClick={signOut} aria-label="Cerrar sesion">
                <Icon name="salir" size={18} />
              </button>
            </div>
          </header>

          <main className="admin-page">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminUIProvider>
  );
}
