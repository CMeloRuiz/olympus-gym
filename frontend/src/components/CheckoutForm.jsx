import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { formatCop } from '../utils/format.js';

/**
 * Formulario de solicitud por WhatsApp. Recibe el estado desde useOrderSubmit
 * para poder usarse igual en el carrito lateral y en la pagina del carrito.
 */
export default function CheckoutForm({ checkout, subtotal, onClose }) {
  const { form, errors, status, result, update, submit, reset } = checkout;

  if (status === 'done' && result) {
    return (
      <div className="checkout checkout--done">
        <div className="checkout__done-icon">
          <Icon name="check" size={30} strokeWidth={2.4} />
        </div>
        <h3>Pedido registrado</h3>
        <p>
          Tu solicitud quedo guardada con el codigo <strong>{result.code}</strong>. Si la pestana de
          WhatsApp no se abrio, usa el boton de abajo.
        </p>
        <a className="btn btn--block" href={result.link} target="_blank" rel="noreferrer noopener">
          <Icon name="whatsapp" size={18} />
          Abrir WhatsApp
        </a>
        <button type="button" className="btn btn--ghost btn--block" onClick={reset}>
          Hacer otro pedido
        </button>
        {onClose && (
          <Link to="/tienda" className="checkout__link" onClick={onClose}>
            Seguir comprando
          </Link>
        )}
      </div>
    );
  }

  return (
    <form
      className="checkout"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      noValidate
    >
      <p className="checkout__intro">
        Dejanos tus datos y preparamos el pedido. El pago se coordina directamente por WhatsApp o en
        el gimnasio.
      </p>

      <div className="field">
        <label className="field__label" htmlFor="checkout-name">
          Nombre completo
        </label>
        <input
          id="checkout-name"
          className="input"
          type="text"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          placeholder="Ej: Laura Medina"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          required
        />
        {errors.name && <span className="field__error">{errors.name}</span>}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="checkout-phone">
          Telefono / WhatsApp
        </label>
        <input
          id="checkout-phone"
          className="input"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          placeholder="Ej: 300 123 4567"
          autoComplete="tel"
          aria-invalid={Boolean(errors.phone)}
          required
        />
        {errors.phone && <span className="field__error">{errors.phone}</span>}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="checkout-note">
          Nota (opcional)
        </label>
        <textarea
          id="checkout-note"
          className="textarea"
          rows={2}
          value={form.note}
          onChange={(event) => update('note', event.target.value)}
          placeholder="Sabor, talla, hora en que pasas por el pedido..."
          maxLength={400}
        />
      </div>

      {errors.general && <div className="alert alert--error">{errors.general}</div>}

      <div className="checkout__total">
        <span>Total</span>
        <strong>{formatCop(subtotal)}</strong>
      </div>

      <button type="submit" className="btn btn--block btn--lg" disabled={status === 'sending'}>
        {status === 'sending' ? (
          <>
            <span className="spinner" />
            Enviando...
          </>
        ) : (
          <>
            <Icon name="whatsapp" size={18} />
            Solicitar por WhatsApp
          </>
        )}
      </button>
    </form>
  );
}
