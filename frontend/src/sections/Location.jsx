import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';
import { whatsappLink } from '../utils/format.js';

export default function Location() {
  const { get, whatsapp } = useSite();
  const ref = useReveal();

  const query = get('maps_query', 'Olympus Gym Villapinzon');
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=es&z=15&output=embed`;

  const schedule = [
    { label: 'Lunes a viernes', value: get('schedule_weekdays') },
    { label: 'Sabados', value: get('schedule_saturday') },
    { label: 'Domingos y festivos', value: get('schedule_sunday') },
  ].filter((item) => item.value);

  return (
    <section className="section location" id="ubicacion">
      <div className="container">
        <div className="section__head reveal" ref={ref}>
          <span className="label">Ubicacion y horarios</span>
          <h2 className="section__title">
            NOS VEMOS EN <span className="accent">VILLAPINZON</span>
          </h2>
        </div>

        <div className="location__grid">
          <div className="location__info card card--cut">
            <ul className="location__list">
              <li>
                <span className="icon-circle icon-circle--sm">
                  <Icon name="pin" size={18} />
                </span>
                <span>
                  <strong>Direccion</strong>
                  {get('contact_address')}
                  <small>{get('contact_city')}</small>
                </span>
              </li>
              <li>
                <span className="icon-circle icon-circle--sm">
                  <Icon name="telefono" size={18} />
                </span>
                <span>
                  <strong>Telefono</strong>
                  <a href={`tel:${get('contact_phone', '').replace(/\s/g, '')}`}>
                    {get('contact_phone')}
                  </a>
                </span>
              </li>
              <li>
                <span className="icon-circle icon-circle--sm">
                  <Icon name="correo" size={18} />
                </span>
                <span>
                  <strong>Correo</strong>
                  <a href={`mailto:${get('contact_email', '')}`}>{get('contact_email')}</a>
                </span>
              </li>
            </ul>

            <div className="location__schedule">
              <h3>
                <Icon name="reloj" size={18} />
                Horarios
              </h3>
              <ul>
                {schedule.map((item) => (
                  <li key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <a
              className="btn btn--block"
              href={whatsappLink(whatsapp, 'Hola Olympus Gym, quiero conocer la sede.')}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="whatsapp" size={18} />
              Escribenos por WhatsApp
            </a>
          </div>

          <div className="location__map">
            <iframe
              src={mapSrc}
              title={`Mapa de ${query}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
