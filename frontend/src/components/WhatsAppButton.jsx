import Icon from './Icon.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { whatsappLink } from '../utils/format.js';

export default function WhatsAppButton() {
  const { whatsapp } = useSite();

  return (
    <a
      className="wa-float"
      href={whatsappLink(whatsapp, 'Hola Olympus Gym, quiero informacion sobre los planes.')}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Escribenos por WhatsApp"
    >
      <Icon name="whatsapp" size={28} />
      <span className="wa-float__label">Escribenos</span>
    </a>
  );
}
