import { useCountUp } from '../hooks/useCountUp.js';
import { useSite } from '../context/SiteContext.jsx';

function Metric({ value, label }) {
  const raw = String(value);
  const numeric = Number(raw.replace(/\D/g, '')) || 0;
  const [ref, current] = useCountUp(numeric);
  // Lo que no sea digito ("+", "h", "%") se conserva tal como lo escribio el cliente.
  const suffix = raw.replace(/[0-9]/g, '');

  return (
    <li className="metric" ref={ref}>
      <strong className="metric__value">
        {current}
        {suffix}
      </strong>
      <span className="metric__label">{label}</span>
    </li>
  );
}

export default function Metrics() {
  const { get } = useSite();

  const metrics = [1, 2, 3, 4]
    .map((index) => ({
      value: get(`metric_${index}_value`),
      label: get(`metric_${index}_label`),
    }))
    .filter((metric) => metric.value && metric.label);

  if (!metrics.length) return null;

  return (
    <section className="metrics" aria-label="Olympus Gym en numeros">
      <div className="container">
        <ul className="metrics__grid">
          {metrics.map((metric) => (
            <Metric key={metric.label} value={metric.value} label={metric.label} />
          ))}
        </ul>
      </div>
    </section>
  );
}
