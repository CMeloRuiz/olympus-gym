import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useSite } from '../context/SiteContext.jsx';

const CHIPS = [
  { label: 'Musculacion', icon: 'mancuerna' },
  { label: 'Cardio', icon: 'cardio' },
  { label: 'Funcional', icon: 'funcional' },
  { label: 'Clases', icon: 'clases' },
];

export default function Hero() {
  const { get } = useSite();

  return (
    <section className="hero">
      <div className="hero__media">
        <img
          src="/img/hero-olympus.webp"
          alt="Zona de maquinas del gimnasio Olympus en Villapinzon"
          width="1800"
          height="1200"
          fetchpriority="high"
          decoding="async"
        />
        <div className="hero__overlay" />
      </div>

      <div className="container hero__inner">
        <span className="label hero__badge">{get('hero_badge')}</span>

        <h1 className="hero__title">
          {get('hero_title_start')} <span className="accent">{get('hero_title_highlight')}</span>{' '}
          {get('hero_title_end')}
        </h1>

        <p className="hero__subtitle">{get('hero_subtitle')}</p>

        <div className="hero__actions">
          <a className="btn btn--lg" href="#planes">
            {get('hero_cta_primary', 'Empieza ahora')}
            <Icon name="flecha" size={18} />
          </a>
          <a className="btn btn--outline btn--lg" href="#nosotros">
            {get('hero_cta_secondary', 'Conoce Olympus')}
          </a>
        </div>

        <ul className="hero__chips">
          {CHIPS.map((chip) => (
            <li key={chip.label}>
              <span className="chip">
                <Icon name={chip.icon} size={16} />
                {chip.label}
              </span>
            </li>
          ))}
        </ul>

        <Link to="/tienda" className="hero__shop-link">
          <Icon name="carrito" size={16} />
          Tambien tenemos tienda de suplementos
          <Icon name="flecha" size={16} />
        </Link>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
