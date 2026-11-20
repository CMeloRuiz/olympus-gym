import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import CheckoutForm from './CheckoutForm.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useOrderSubmit } from '../hooks/useOrderSubmit.js';
import { formatCop } from '../utils/format.js';
import { resolveImage } from '../services/api';

export default function CartDrawer() {
  const { items, subtotal, count, isOpen, close, updateQuantity, removeItem } = useCart();
  const [step, setStep] = useState('cart');
  const checkout = useOrderSubmit();
  const panelRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('is-locked', isOpen);
    return () => document.body.classList.remove('is-locked');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const timer = setTimeout(() => panelRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
    };
  }, [isOpen, close]);

  // Al cerrar volvemos al carrito y limpiamos la confirmacion anterior.
  const { status: checkoutStatus, reset: resetCheckout } = checkout;
  useEffect(() => {
    if (isOpen) return;
    setStep('cart');
    if (checkoutStatus === 'done') resetCheckout();
  }, [isOpen, checkoutStatus, resetCheckout]);

  return (
    <>
      <div
        className={`drawer__backdrop${isOpen ? ' is-open' : ''}`}
        onClick={close}
        aria-hidden="true"
      />
      <aside
        className={`drawer${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        aria-hidden={!isOpen}
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="drawer__head">
          <div>
            <span className="label">Tu carrito</span>
            <h2 className="drawer__title">
              {checkout.status === 'done'
                ? 'Pedido enviado'
                : `${count} producto${count === 1 ? '' : 's'}`}
            </h2>
          </div>
          <button type="button" className="drawer__close" onClick={close} aria-label="Cerrar carrito">
            <Icon name="cerrar" size={22} />
          </button>
        </header>

        <div className="drawer__body">
          {items.length === 0 && step === 'cart' ? (
            <div className="drawer__empty">
              <Icon name="carrito" size={40} />
              <h3>Todavia no hay nada aqui</h3>
              <p>Agrega suplementos o accesorios y arma tu pedido en un minuto.</p>
              <Link to="/tienda" className="btn btn--outline" onClick={close}>
                Ver la tienda
              </Link>
            </div>
          ) : step === 'cart' && items.length > 0 ? (
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.id} className="cart-item">
                  <div className="cart-item__image">
                    {item.image ? (
                      <img src={resolveImage(item.image)} alt="" loading="lazy" width="72" height="72" />
                    ) : (
                      <Icon name="caja" size={24} />
                    )}
                  </div>

                  <div className="cart-item__info">
                    <Link to={`/tienda/${item.slug}`} onClick={close} className="cart-item__name">
                      {item.name}
                    </Link>
                    <span className="cart-item__price">{formatCop(item.priceCop)}</span>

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
          ) : (
            <CheckoutForm checkout={checkout} subtotal={subtotal} onClose={close} />
          )}
        </div>

        {items.length > 0 && step === 'cart' && (
          <footer className="drawer__foot">
            <div className="drawer__subtotal">
              <span>Subtotal</span>
              <strong>{formatCop(subtotal)}</strong>
            </div>
            <button type="button" className="btn btn--block" onClick={() => setStep('checkout')}>
              Continuar
              <Icon name="flecha" size={18} />
            </button>
            <Link to="/carrito" className="drawer__link" onClick={close}>
              Ver carrito completo
            </Link>
          </footer>
        )}

        {step === 'checkout' && checkout.status !== 'done' && (
          <footer className="drawer__foot drawer__foot--plain">
            <button type="button" className="drawer__link" onClick={() => setStep('cart')}>
              <Icon name="flechaIzq" size={16} />
              Volver al carrito
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
