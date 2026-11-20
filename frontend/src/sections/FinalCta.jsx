import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';
import { whatsappLink } from '../utils/format.js';

export default function FinalCta() {
  const { get, whatsapp } = useSite();
  const ref = useReveal();

  return (
    <section className="section final-cta">
      <div className="container">
        <div className="final-cta__panel reveal" ref={ref}>
          <span className="label">Da el primer paso</span>
          <h2>
            {get('cta_title_start')} <span className="accent">{get('cta_title_highlight')}</span>
          </h2>
          <p>{get('cta_text')}</p>

          <div className="final-cta__actions">
            <a
              className="btn btn--lg"
              href={whatsappLink(whatsapp, 'Hola Olympus Gym, quiero empezar a entrenar.')}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="whatsapp" size={18} />
              Hablar con Olympus
            </a>
            <Link className="btn btn--outline btn--lg" to="/tienda">
              Ver la tienda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
