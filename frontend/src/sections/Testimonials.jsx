import Icon from '../components/Icon.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';

function Card({ testimonial }) {
  return (
    <li className="testimonial card">
      <div className="testimonial__stars" aria-label={`${testimonial.rating} de 5 estrellas`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Icon
            key={index}
            name="estrella"
            size={15}
            className={index < testimonial.rating ? 'is-on' : 'is-off'}
          />
        ))}
      </div>
      <p className="testimonial__message">{testimonial.message}</p>
      <div className="testimonial__person">
        <span className="testimonial__avatar" aria-hidden="true">
          {testimonial.name.charAt(0)}
        </span>
        <span>
          <strong>{testimonial.name}</strong>
          {testimonial.role && <small>{testimonial.role}</small>}
        </span>
      </div>
    </li>
  );
}

export default function Testimonials() {
  const { testimonials } = useSite();
  const headRef = useReveal();

  if (!testimonials.length) return null;

  // Duplicamos la lista para que el marquee no muestre huecos al reiniciar.
  const track = [...testimonials, ...testimonials];

  return (
    <section className="section section--tight testimonials">
      <div className="container">
        <div className="section__head section__head--center reveal" ref={headRef}>
          <span className="label">Testimonios</span>
          <h2 className="section__title">
            LO QUE DICEN <span className="accent">NUESTROS AFILIADOS</span>
          </h2>
        </div>
      </div>

      <div className="marquee">
        <ul className="marquee__track" style={{ '--items': testimonials.length }}>
          {track.map((testimonial, index) => (
            <Card key={`${testimonial.id}-${index}`} testimonial={testimonial} />
          ))}
        </ul>
      </div>
    </section>
  );
}
