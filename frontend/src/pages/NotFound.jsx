import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

export default function NotFound() {
  useDocumentMeta('Pagina no encontrada', 'La pagina que buscas no existe o fue movida.');

  return (
    <section className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">404</span>
        <span className="label">Te saliste de la rutina</span>
        <h1>
          ESTA PAGINA <span className="accent">NO EXISTE</span>
        </h1>
        <p>
          Puede que el enlace este roto o que hayamos movido el contenido. Vuelve al inicio o pasa
          por la tienda.
        </p>
        <div className="notfound__actions">
          <Link className="btn btn--lg" to="/">
            Ir al inicio
            <Icon name="flecha" size={18} />
          </Link>
          <Link className="btn btn--outline btn--lg" to="/tienda">
            Ver la tienda
          </Link>
        </div>
      </div>
    </section>
  );
}
