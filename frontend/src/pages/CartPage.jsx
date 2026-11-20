import { Link } from 'react-router-dom';

import Icon from '../components/Icon.jsx';
import CheckoutForm from '../components/CheckoutForm.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useOrderSubmit } from '../hooks/useOrderSubmit.js';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';
import { formatCop } from '../utils/format.js';
import { resolveImage } from '../services/api';

export default function CartPage() {
  useDocumentMeta('Carrito', 'Revisa tu pedido y solicitalo por WhatsApp.');

  const { items, subtotal, count, updateQuantity, removeItem, clear } = useCart();
  const checkout = useOrderSubmit();

  return (
    <div className="cart-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Ruta de navegacion">
          <Link to="/">Inicio</Link>
          <Icon name="chevron" size={13} />
          <Link to="/tienda">Tienda</Link>
          <Icon name="chevron" size={13} />
          <span aria-current="page">Carrito</span>
        </nav>

        <div className="section__head">
          <span className="label">Tu pedido</span>
          <h1 className="section__title">
            CARRITO DE <span className="accent">COMPRAS</span>
          </h1>
        </div>

        {items.length === 0 && checkout.status !== 'done' ? (
          <div className="empty">
            <h3>Tu carrito esta vacio</h3>
            <p>Agrega suplementos o accesorios desde la tienda y vuelve aqui para pedirlos.</p>
            <Link to="/tienda" className="btn">
              Ir a la tienda
              <Icon name="flecha" size={18} />
            </Link>
          </div>
        ) : (
          <div className="cart-page__grid">
            <div>
              {items.length > 0 && (
                <>
                  <div className="cart-page__head">
                    <span>
                      {count} producto{count === 1 ? '' : 's'}
                    </span>
                    <button type="button" className="cart-page__clear" onClick={clear}>
                      <Icon name="basura" size={15} />
                      Vaciar carrito
                    </button>
                  </div>

                  <ul className="cart-list">
                    {items.map((item) => (
                      <li key={item.id} className="cart-item">
                        <div className="cart-item__image">
                          {item.image ? (
                            <img
                              src={resolveImage(item.image)}
                              alt=""
                              loading="lazy"
                              width="72"
                              height="72"
                            />
                          ) : (
                            <Icon name="caja" size={24} />
                          )}
                        </div>

                        <div className="cart-item__info">
                          <Link to={`/tienda/${item.slug}`} className="cart-item__name">
                            {item.name}
                          </Link>
                          <span className="cart-item__price">{formatCop(item.priceCop)} c/u</span>
                          <div className="qty">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={`Quitar una unidad de ${item.name}`}
                            >
                              <Icon name="menos" size={14} strokeWidth={2.4} />
                            </button>
                            <span aria-live="polite">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= 50}
                              aria-label={`Agregar una unidad de ${item.name}`}
                            >
                              <Icon name="mas" size={14} strokeWidth={2.4} />
                            </button>
                          </div>
                        </div>

                        <div className="cart-item__side">
                          <strong>{formatCop(item.priceCop * item.quantity)}</strong>
                          <button
                            type="button"
                            className="cart-item__remove"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Eliminar ${item.name} del carrito`}
                          >
                            <Icon name="basura" size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <Link to="/tienda" className="cart-page__back">
                    <Icon name="flechaIzq" size={16} />
                    Seguir comprando
                  </Link>
                </>
              )}
            </div>

            <aside className="cart-page__summary card card--cut">
              <h2>Resumen</h2>
              <CheckoutForm checkout={checkout} subtotal={subtotal} />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
