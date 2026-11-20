import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Icon from '../components/Icon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { publicApi, resolveImage } from '../services/api';
import { useCart } from '../context/CartContext.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';
import { formatCop } from '../utils/format.js';

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem, open } = useCart();

  const [state, setState] = useState({ status: 'loading', product: null, related: [] });
  const [active, setActive] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const product = state.product;

  useDocumentMeta(
    product ? product.name : 'Producto',
    product ? product.description.slice(0, 155) : undefined
  );

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', product: null, related: [] });
    setActive(0);
    setQuantity(1);

    publicApi
      .product(slug)
      .then((response) => {
        if (!alive) return;
        setState({ status: 'ready', product: response.product, related: response.related });
      })
      .catch((error) => {
        if (!alive) return;
        setState({ status: error.status === 404 ? 'missing' : 'error', product: null, related: [] });
      });

    return () => {
      alive = false;
    };
  }, [slug]);

  if (state.status === 'loading') {
    return (
      <div className="container detail detail--loading">
        <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 14 }} />
        <div className="stack">
          <div className="skeleton" style={{ height: 16, width: '30%' }} />
          <div className="skeleton" style={{ height: 40, width: '80%' }} />
          <div className="skeleton" style={{ height: 90 }} />
          <div className="skeleton" style={{ height: 48, width: '60%' }} />
        </div>
      </div>
    );
  }

  if (state.status !== 'ready') {
    return (
      <div className="container detail__error">
        <div className="empty">
          <h3>{state.status === 'missing' ? 'Este producto ya no esta' : 'No pudimos cargar el producto'}</h3>
          <p>
            {state.status === 'missing'
              ? 'Puede que lo hayamos retirado del catalogo. Mira el resto de la tienda.'
              : 'Revisa tu conexion e intenta de nuevo.'}
          </p>
          <Link to="/tienda" className="btn btn--outline">
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images.length ? product.images : [];
  const available = product.inStock;

  const add = () => {
    addItem(product, quantity);
    open();
  };

  return (
    <div className="detail-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Ruta de navegacion">
          <Link to="/">Inicio</Link>
          <Icon name="chevron" size={13} />
          <Link to="/tienda">Tienda</Link>
          {product.category && (
            <>
              <Icon name="chevron" size={13} />
              <Link to={`/tienda?categoria=${product.category.slug}`}>{product.category.name}</Link>
            </>
          )}
          <Icon name="chevron" size={13} />
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="detail">
          <div className="detail__gallery">
            <div className="detail__main">
              {images.length ? (
                <img
                  src={resolveImage(images[active].url)}
                  alt={images[active].alt || product.name}
                  width="800"
                  height="800"
                />
              ) : (
                <span className="product__placeholder">
                  <Icon name="caja" size={48} />
                </span>
              )}
              {!available && <span className="product__stamp product__stamp--lg">Agotado</span>}
            </div>

            {images.length > 1 && (
              <div className="detail__thumbs" role="tablist" aria-label="Imagenes del producto">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    role="tab"
                    aria-selected={index === active}
                    className={`detail__thumb${index === active ? ' is-active' : ''}`}
                    onClick={() => setActive(index)}
                  >
                    <img src={resolveImage(image.url)} alt="" width="90" height="90" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail__info">
            {product.category && <span className="label">{product.category.name}</span>}
            <h1 className="detail__name">{product.name}</h1>

            <div className="detail__meta">
              <span className="price detail__price">{formatCop(product.priceCop)}</span>
              <span className={`badge ${available ? 'badge--ok' : 'badge--danger'}`}>
                {available ? 'Disponible' : 'Agotado'}
              </span>
              {product.brand && <span className="badge badge--muted">{product.brand}</span>}
            </div>

            <p className="detail__description">{product.description}</p>

            <div className="detail__actions">
              <div className="qty qty--lg">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1 || !available}
                  aria-label="Disminuir cantidad"
                >
                  <Icon name="menos" size={16} strokeWidth={2.4} />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(50, value + 1))}
                  disabled={!available}
                  aria-label="Aumentar cantidad"
                >
                  <Icon name="mas" size={16} strokeWidth={2.4} />
                </button>
              </div>

              <button type="button" className="btn btn--lg" onClick={add} disabled={!available}>
                <Icon name="carrito" size={18} />
                {available ? 'Agregar al carrito' : 'Sin existencias'}
              </button>
            </div>

            <ul className="detail__notes">
              <li>
                <Icon name="whatsapp" size={16} />
                Pides por WhatsApp y recoges en el gimnasio.
              </li>
              <li>
                <Icon name="check" size={16} strokeWidth={3} />
                Te asesoramos sobre como tomarlo segun tu rutina.
              </li>
            </ul>
          </div>
        </div>

        {state.related.length > 0 && (
          <section className="detail__related">
            <div className="section__head">
              <span className="label">Tambien te puede servir</span>
              <h2 className="section__title">
                PRODUCTOS <span className="accent">RELACIONADOS</span>
              </h2>
            </div>
            <div className="shop__grid">
              {state.related.map((item, index) => (
                <ProductCard key={item.id} product={item} index={index} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
