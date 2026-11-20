import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';

const REASONS = [
  {
    icon: 'pesa',
    title: 'Te acompanamos desde el dia uno',
    text: 'Si nunca has entrenado, te armamos la rutina y te ensenamos la tecnica. Nadie se queda mirando las maquinas sin saber que hacer.',
  },
  {
    icon: 'bascula',
    title: 'Medimos tu progreso de verdad',
    text: 'Jornadas de toma de medidas antropometricas para que sepas como vas con numeros, no con suposiciones.',
  },
  {
    icon: 'mancuerna',
    title: 'Equipos para todo tipo de entrenamiento',
    text: 'Musculacion, cardio y zona funcional en el mismo espacio, con mantenimiento al dia.',
  },
  {
    icon: 'reloj',
    title: 'Horarios que se ajustan a tu dia',
    text: 'Abrimos temprano y cerramos tarde para que entrenes antes del trabajo o al salir.',
  },
];

function Reason({ reason, index }) {
  const ref = useReveal();

  return (
    <li className="why__card card card--cut reveal" ref={ref} style={{ '--reveal-delay': `${index * 90}ms` }}>
      <span className="why__number">{String(index + 1).padStart(2, '0')}</span>
      <span className="icon-circle">
        <Icon name={reason.icon} size={24} />
      </span>
      <h3>{reason.title}</h3>
      <p>{reason.text}</p>
    </li>
  );
}

export default function WhyOlympus() {
  const headRef = useReveal();

  return (
    <section className="section why">
      <div className="container">
        <div className="section__head reveal" ref={headRef}>
          <span className="label">Por que Olympus</span>
          <h2 className="section__title">
            NO ES SOLO UN <span className="accent">GIMNASIO</span>
          </h2>
          <p className="section__text">
            Es el lugar donde la gente de Villapinzon vuelve cada dia porque se siente acompanada y
            ve resultados.
          </p>
        </div>

        <ul className="why__grid">
          {REASONS.map((reason, index) => (
            <Reason key={reason.title} reason={reason} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}
