import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatCop } from '../utils/format.js';
import { resolveImage } from '../services/api';

export default function ProductCard({ product, index = 0 }) {
  const { addItem, open } = useCart();
  const available = product.inStock;

  const add = () => {
    addItem(product, 1);
    open();
  };

  return (
    <article className="product card" style={{ '--reveal-delay': `${(index % 4) * 80}ms` }}>
      <Link to={`/tienda/${product.slug}`} className="product__media" tabIndex={-1} aria-hidden="true">
        {product.image ? (
          <img
            src={resolveImage(product.image)}
            alt=""
            width="800"
            height="800"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="product__placeholder">
            <Icon name="caja" size={34} />
          </span>
        )}
        {!available && <span className="product__stamp">Agotado</span>}
        {product.featured && available && <span className="product__flag">Destacado</span>}
      </Link>

      <div className="product__body">
        {product.category && <span className="product__category">{product.category.name}</span>}

        <h3 className="product__name">
          <Link to={`/tienda/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="product__foot">
          <span className="price">{formatCop(product.priceCop)}</span>
          <span className={`badge ${available ? 'badge--ok' : 'badge--danger'}`}>
            {available ? 'Disponible' : 'Agotado'}
          </span>
        </div>

        <button type="button" className="btn btn--sm btn--block" onClick={add} disabled={!available}>
          <Icon name="carrito" size={16} />
          {available ? 'Agregar al carrito' : 'Sin existencias'}
        </button>
      </div>
    </article>
  );
}
