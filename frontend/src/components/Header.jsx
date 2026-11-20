import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useCart } from '../context/CartContext.jsx';

const LINKS = [
  { label: 'Inicio', to: '/', hash: '' },
  { label: 'Nosotros', to: '/', hash: '#nosotros' },
  { label: 'Servicios', to: '/', hash: '#servicios' },
  { label: 'Planes', to: '/', hash: '#planes' },
  { label: 'Tienda', to: '/tienda', hash: '' },
  { label: 'Contacto', to: '/', hash: '#contacto' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, open } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.classList.toggle('is-locked', menuOpen);
    return () => document.body.classList.remove('is-locked');
  }, [menuOpen]);

  /** Los enlaces con ancla deben funcionar tambien desde la tienda. */
  const goTo = (event, link) => {
    if (!link.hash) return;
    event.preventDefault();
    setMenuOpen(false);

    if (location.pathname !== '/') {
      navigate(`/${link.hash}`);
      return;
    }
    const target = document.querySelector(link.hash);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', link.hash);
    }
  };

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <div className="container header__inner">
        <Link to="/" className="header__logo" aria-label="Olympus Gym - ir al inicio">
          <img src="/brand/olympus-logo-oscuro.png" alt="Olympus Gym" width="150" height="83" />
        </Link>

        <nav className={`header__nav${menuOpen ? ' is-open' : ''}`} aria-label="Navegacion principal">
          <ul>
            {LINKS.map((link) => (
              <li key={link.label}>
                {link.hash ? (
                  <a href={`${link.to === '/' ? '' : link.to}${link.hash}`} onClick={(event) => goTo(event, link)}>
                    {link.label}
                  </a>
                ) : (
                  <NavLink to={link.to} end={link.to === '/'}>
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
          <a className="btn btn--sm header__nav-cta" href="/tienda">
            Ir a la tienda
          </a>
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className="header__cart"
            onClick={open}
            aria-label={`Abrir carrito (${count} ${count === 1 ? 'producto' : 'productos'})`}
          >
            <Icon name="carrito" size={22} />
            {count > 0 && <span className="header__cart-count">{count > 99 ? '99+' : count}</span>}
          </button>

          <button
            type="button"
            className="header__burger"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Cerrar menu' : 'Abrir menu'}
          >
            <Icon name={menuOpen ? 'cerrar' : 'menu'} size={24} />
          </button>
        </div>
      </div>

      {menuOpen && <button type="button" className="header__overlay" onClick={() => setMenuOpen(false)} aria-label="Cerrar menu" />}
    </header>
  );
}
