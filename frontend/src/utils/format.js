/** Precio en pesos colombianos: 52000 -> "$ 52.000". */
export function formatCop(value) {
  const amount = Number(value) || 0;
  return `$ ${amount.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
}

/**
 * Fecha larga en espanol: "2 de noviembre de 2025".
 * Sin dia de la semana a proposito: el gimnasio suele escribirlo el mismo
 * en el titulo o en el horario ("lunes festivo").
 */
export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Fecha corta con hora, para el panel. */
export function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Fecha en formato yyyy-mm-dd para inputs de tipo date. */
export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

/** Texto a slug (vista previa en el formulario de productos). */
export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Enlace de WhatsApp con mensaje prellenado. */
export function whatsappLink(number, message) {
  const clean = String(number || '').replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
