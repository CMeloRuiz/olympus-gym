import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';

const SERVICES = [
  {
    id: 'musculacion',
    icon: 'mancuerna',
    title: 'Musculacion',
    summary: 'Maquinas, peso libre y rutinas por objetivo para ganar fuerza y masa muscular.',
    detail: [
      'Rutina dividida segun tu nivel y los dias que puedas venir.',
      'Instructor en sala para corregir tecnica en los ejercicios base.',
      'Progresion de cargas revisada cada mes.',
    ],
    image: '/img/servicio-musculacion.webp',
    alt: 'Rack de mancuernas en Olympus Gym',
  },
  {
    id: 'cardio',
    icon: 'cardio',
    title: 'Cardio',
    summary: 'Trotadoras, eliptica y bicicletas para quemar grasa y cuidar el corazon.',
    detail: [
      'Planes de cardio segun tu objetivo: salud, quema de grasa o resistencia.',
      'Control de intensidad para que avances sin lesionarte.',
      'Combinable con cualquier rutina de pesas.',
    ],
    image: '/img/servicio-cardio.webp',
    alt: 'Zona de cardio con trotadoras',
  },
  {
    id: 'funcional',
    icon: 'funcional',
    title: 'Entrenamiento funcional',
    summary: 'Clases dinamicas con kettlebells, cuerdas y peso corporal, en grupo.',
    detail: [
      'Sesiones de alta intensidad guiadas por un entrenador.',
      'Mejora movilidad, coordinacion y resistencia.',
      'Ambiente grupal: la mejor forma de no abandonar.',
    ],
    image: '/img/servicio-funcional.webp',
    alt: 'Entrenamiento funcional con kettlebell',
  },
];

function ServiceCard({ service, index }) {
  const [open, setOpen] = useState(false);
  const ref = useReveal();

  return (
    <li className="service card reveal" ref={ref} style={{ '--reveal-delay': `${index * 100}ms` }}>
      <div className="service__media">
        <img src={service.image} alt={service.alt} width="800" height="700" loading="lazy" decoding="async" />
        <span className="icon-circle service__icon">
          <Icon name={service.icon} size={22} />
        </span>
      </div>

      <div className="service__body">
        <h3>{service.title}</h3>
        <p>{service.summary}</p>

        <div className={`service__detail${open ? ' is-open' : ''}`}>
          <ul>
            {service.detail.map((item) => (
              <li key={item}>
                <Icon name="check" size={13} strokeWidth={3} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className="service__toggle"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          {open ? 'Ocultar detalle' : 'Ver detalle'}
          <Icon name="chevron" size={16} className={open ? 'is-rotated' : ''} />
        </button>
      </div>
    </li>
  );
}

export default function Services() {
  const headRef = useReveal();

  return (
    <section className="section services" id="servicios">
      <div className="container">
        <div className="services__head reveal" ref={headRef}>
          <div className="section__head">
            <span className="label">Servicios</span>
            <h2 className="section__title">
              ENTRENA COMO <span className="accent">QUIERAS</span>
            </h2>
          </div>
          <a className="services__all" href="#planes">
            Ver todos
            <Icon name="flecha" size={18} />
          </a>
        </div>

        <ul className="services__grid">
          {SERVICES.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}
