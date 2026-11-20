import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';

export default function About() {
  const { get } = useSite();
  const textRef = useReveal();
  const imageRef = useReveal();

  const checks = get('about_checks', '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className="section about" id="nosotros">
      <div className="container about__grid">
        <div className="about__text reveal" ref={textRef}>
          <span className="label">Quienes somos</span>
          <h2 className="section__title">
            {get('about_title_start')} <span className="accent">{get('about_title_highlight')}</span>
          </h2>
          <p className="section__text">{get('about_text')}</p>

          <ul className="about__checks">
            {checks.map((item) => (
              <li key={item}>
                <span className="about__check">
                  <Icon name="check" size={13} strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <a className="btn btn--outline" href="#planes">
            Ver planes y membresias
            <Icon name="flecha" size={18} />
          </a>
        </div>

        <figure className="about__media reveal" ref={imageRef}>
          <img
            src="/img/nosotros-olympus.webp"
            alt="Zona de entrenamiento de Olympus Gym"
            width="1100"
            height="1300"
            loading="lazy"
            decoding="async"
          />
          <figcaption className="about__badge">
            <strong>{get('about_years', '8')}</strong>
            <span>Anos de oficio</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
