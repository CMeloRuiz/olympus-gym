import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';
import { resolveImage } from '../services/api';
import { formatDate, whatsappLink } from '../utils/format.js';

function AnnouncementCard({ announcement, index, whatsapp }) {
  const ref = useReveal();
  const date = formatDate(announcement.eventDate);

  return (
    <li
      className="news card card--cut reveal"
      ref={ref}
      style={{ '--reveal-delay': `${index * 100}ms` }}
    >
      {announcement.imageUrl && (
        <div className="news__media">
          <img
            src={resolveImage(announcement.imageUrl)}
            alt=""
            width="900"
            height="600"
            loading="lazy"
            decoding="async"
          />
        </div>
      )}

      <div className="news__body">
        <h3>{announcement.title}</h3>
        <p>{announcement.description}</p>

        {(date || announcement.eventTime) && (
          <div className="news__meta">
            {date && (
              <span className="news__box">
                <Icon name="calendario" size={20} />
                <span className="news__box-text">{date}</span>
              </span>
            )}
            {announcement.eventTime && (
              <span className="news__box">
                <Icon name="reloj" size={20} />
                <span className="news__box-text">{announcement.eventTime}</span>
              </span>
            )}
          </div>
        )}

        {announcement.note && <p className="news__note">{announcement.note}</p>}

        {announcement.ctaLabel && (
          <a
            className="btn btn--outline btn--sm"
            href={
              announcement.ctaUrl ||
              whatsappLink(whatsapp, `Hola Olympus Gym, quiero participar en: ${announcement.title}`)
            }
            target={announcement.ctaUrl ? '_self' : '_blank'}
            rel="noreferrer noopener"
          >
            {announcement.ctaLabel}
            <Icon name="flecha" size={16} />
          </a>
        )}
      </div>
    </li>
  );
}

export default function Announcements() {
  const { announcements, whatsapp } = useSite();
  const headRef = useReveal();

  if (!announcements.length) return null;

  return (
    <section className="section news-section" id="novedades">
      <div className="container">
        <div className="section__head section__head--center reveal" ref={headRef}>
          <span className="label">Jornadas y novedades</span>
          <h2 className="section__title">
            LO QUE VIENE EN <span className="accent">OLYMPUS</span>
          </h2>
          <p className="section__text">
            Jornadas, promociones y fechas especiales. Esta seccion la actualiza el gimnasio desde su
            panel.
          </p>
        </div>

        <ul className="news__grid">
          {announcements.map((announcement, index) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              index={index}
              whatsapp={whatsapp}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
