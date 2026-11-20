import { useCallback, useState } from 'react';
import { publicApi } from '../services/api';
import { useCart } from '../context/CartContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { formatCop, whatsappLink } from '../utils/format.js';

function validate({ name, phone }) {
  const errors = {};
  if (name.trim().length < 3) errors.name = 'Escribe tu nombre completo.';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) errors.phone = 'Escribe un telefono valido.';
  return errors;
}

/**
 * Guarda el pedido en la base de datos y luego abre WhatsApp con el detalle.
 * El pedido queda registrado aunque el cliente no envie el mensaje.
 */
export function useOrderSubmit() {
  const { items, subtotal, clear } = useCart();
  const { whatsapp } = useSite();

  const [form, setForm] = useState({ name: '', phone: '', note: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);

  const update = useCallback((field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }, []);

  const buildMessage = useCallback(
    (code) => {
      const lines = items.map(
        (item) => `• ${item.quantity} x ${item.name} — ${formatCop(item.priceCop * item.quantity)}`
      );
      return [
        `Hola Olympus Gym, quiero hacer este pedido (${code}):`,
        '',
        ...lines,
        '',
        `Total: ${formatCop(subtotal)}`,
        '',
        `Nombre: ${form.name.trim()}`,
        `Telefono: ${form.phone.trim()}`,
        form.note.trim() ? `Nota: ${form.note.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    },
    [items, subtotal, form]
  );

  const submit = useCallback(async () => {
    const validation = validate(form);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return null;
    }

    setStatus('sending');
    try {
      const response = await publicApi.createOrder({
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        note: form.note.trim() || undefined,
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
      });

      const code = response.order.code;
      const link = whatsappLink(whatsapp, buildMessage(code));

      // Se abre en otra pestana para no perder la confirmacion en pantalla.
      window.open(link, '_blank', 'noopener,noreferrer');

      setResult({ code, link });
      setStatus('done');
      clear();
      return response.order;
    } catch (error) {
      setErrors({ general: error.message });
      setStatus('idle');
      return null;
    }
  }, [form, items, whatsapp, buildMessage, clear]);

  const reset = useCallback(() => {
    setForm({ name: '', phone: '', note: '' });
    setErrors({});
    setStatus('idle');
    setResult(null);
  }, []);

  return { form, errors, status, result, update, submit, reset };
}
