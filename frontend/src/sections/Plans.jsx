import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';
import { formatCop, whatsappLink } from '../utils/format.js';

function PlanCard({ plan, index, whatsapp }) {
  const ref = useReveal();

  return (
    <li
      className={`plan card reveal${plan.highlighted ? ' plan--highlight' : ''}`}
      ref={ref}
      style={{ '--reveal-delay': `${index * 100}ms` }}
    >
      {plan.highlighted && plan.badge && <span className="plan__badge">{plan.badge}</span>}

      <h3 className="plan__name">{plan.name}</h3>
      {plan.description && <p className="plan__description">{plan.description}</p>}

      <p className="plan__price">
        <span>{formatCop(plan.priceCop)}</span>
        <small>/ {plan.period}</small>
      </p>

      <ul className="plan__benefits">
        {plan.benefits.map((benefit) => (
          <li key={benefit}>
            <Icon name="check" size={13} strokeWidth={3} />
            {benefit}
          </li>
        ))}
      </ul>

      <a
        className={`btn btn--block${plan.highlighted ? '' : ' btn--outline'}`}
        href={whatsappLink(whatsapp, `Hola Olympus Gym, me interesa el plan ${plan.name}.`)}
        target="_blank"
        rel="noreferrer noopener"
      >
        Quiero este plan
      </a>
    </li>
  );
}

export default function Plans() {
  const { plans, whatsapp, status } = useSite();
  const headRef = useReveal();

  return (
    <section className="section plans" id="planes">
      <div className="container">
        <div className="section__head section__head--center reveal" ref={headRef}>
          <span className="label">Planes y membresias</span>
          <h2 className="section__title">
            ELIGE COMO <span className="accent">EMPEZAR</span>
          </h2>
          <p className="section__text">
            Sin matricula escondida ni permanencia. Pregunta en recepcion por los planes trimestrales
            y anuales.
          </p>
        </div>

        {status === 'loading' ? (
          <ul className="plans__grid">
            {Array.from({ length: 3 }).map((_, index) => (
              <li key={index} className="plan card">
                <div className="skeleton" style={{ height: 240 }} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="plans__grid">
            {plans.map((plan, index) => (
              <PlanCard key={plan.id} plan={plan} index={index} whatsapp={whatsapp} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
