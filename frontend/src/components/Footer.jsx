import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { whatsappLink } from '../utils/format.js';

export default function Footer() {
  const { get, whatsapp, instagram, facebook } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="contacto">
      <div className="container footer__inner">
        <div className="footer__brand">
          <img src="/brand/olympus-logo-oscuro.png" alt="Olympus Gym" width="180" height="99" loading="lazy" />
          <p>
            Gimnasio en {get('contact_city', 'Villapinzon, Cundinamarca')}. Musculacion, cardio y
            entrenamiento funcional con acompanamiento real.
          </p>
          <div className="footer__social">
            {instagram && (
              <a href={instagram} target="_blank" rel="noreferrer noopener" aria-label="Instagram de Olympus Gym">
                <Icon name="instagram" size={20} />
              </a>
            )}
            {facebook && (
              <a href={facebook} target="_blank" rel="noreferrer noopener" aria-label="Facebook de Olympus Gym">
                <Icon name="facebook" size={20} />
              </a>
            )}
            <a
              href={whatsappLink(whatsapp, 'Hola Olympus Gym, quiero informacion.')}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Escribir por WhatsApp"
            >
              <Icon name="whatsapp" size={20} />
            </a>
          </div>
        </div>

        <nav className="footer__col" aria-label="Enlaces del sitio">
          <h3>Sitio</h3>
          <ul>
            <li>
              <Link to="/">Inicio</Link>
            </li>
            <li>
              <a href="/#nosotros">Nosotros</a>
            </li>
            <li>
              <a href="/#servicios">Servicios</a>
            </li>
            <li>
              <a href="/#planes">Planes</a>
            </li>
            <li>
              <Link to="/tienda">Tienda</Link>
            </li>
          </ul>
        </nav>

        <div className="footer__col">
          <h3>Contacto</h3>
          <ul className="footer__contact">
            <li>
              <Icon name="pin" size={18} />
              <span>{get('contact_address', 'Villapinzon, Cundinamarca')}</span>
            </li>
            <li>
              <Icon name="telefono" size={18} />
              <a href={`tel:${get('contact_phone', '').replace(/\s/g, '')}`}>{get('contact_phone', '')}</a>
            </li>
            <li>
              <Icon name="correo" size={18} />
              <a href={`mailto:${get('contact_email', '')}`}>{get('contact_email', '')}</a>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h3>Horarios</h3>
          <ul className="footer__schedule">
            <li>
              <span>Lunes a viernes</span>
              <strong>{get('schedule_weekdays', '')}</strong>
            </li>
            <li>
              <span>Sabados</span>
              <strong>{get('schedule_saturday', '')}</strong>
            </li>
            <li>
              <span>Domingos y festivos</span>
              <strong>{get('schedule_sunday', '')}</strong>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>&copy; {year} Olympus Gym. Todos los derechos reservados.</p>
        <p className="footer__credit">
          Desarrollado por <span>ColdevIA</span>
        </p>
      </div>
    </footer>
  );
}
