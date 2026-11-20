import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';

export default function Experience() {
  const { get, instagram } = useSite();
  const ref = useReveal();

  // Si el gimnasio todavia no tiene video, el boton lleva a su Instagram.
  const target = get('video_url') || instagram;

  return (
    <section className="section experience">
      <div className="container">
        <div className="experience__panel reveal" ref={ref}>
          <img
            src="/img/experiencia-olympus.webp"
            alt="Entrenamiento con cuerdas de batalla en Olympus Gym"
            width="1400"
            height="900"
            loading="lazy"
            decoding="async"
          />
          <div className="experience__overlay" />

          <div className="experience__content">
            <span className="label">Experiencia Olympus</span>
            <h2>
              {get('experience_title_start')}{' '}
              <span className="accent">{get('experience_title_highlight')}</span>
            </h2>
            <p>{get('experience_text')}</p>
          </div>

          <a
            className="experience__play"
            href={target}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={get('video_url') ? 'Ver el video del gimnasio' : 'Ver el Instagram del gimnasio'}
          >
            <Icon name="play" size={26} />
            <span className="experience__pulse" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
