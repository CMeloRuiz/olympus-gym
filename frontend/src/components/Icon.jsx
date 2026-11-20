/**
 * Set de iconos SVG propios, en linea y con trazo heredado del color del texto.
 * Se dibujan sobre una rejilla de 24x24.
 */

const paths = {
  mancuerna: (
    <>
      <path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" />
    </>
  ),
  pesa: (
    <>
      <circle cx="12" cy="9" r="4" />
      <path d="M4.5 20c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6" />
    </>
  ),
  cardio: (
    <>
      <path d="M3 12h3.5l2-4.5 3 9 2.5-6 1.5 3H21" />
    </>
  ),
  funcional: (
    <>
      <circle cx="12" cy="5" r="2.2" />
      <path d="M12 7.5v5M12 12.5l-3.5 4M12 12.5l3.5 4M7 10.5l10 0" />
    </>
  ),
  clases: (
    <>
      <circle cx="8" cy="7" r="2.4" />
      <circle cx="16.5" cy="8.5" r="2" />
      <path d="M3.5 19c.6-3 2.4-4.6 4.5-4.6s3.9 1.6 4.5 4.6M14 19c.4-2.3 1.7-3.6 3-3.6s2.3 1 2.8 2.6" />
    </>
  ),
  bascula: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M8.5 9.5A5 5 0 0 1 15.5 9.5" />
      <path d="M12 9.8V12" />
    </>
  ),
  cinta: (
    <>
      <rect x="2.5" y="8" width="19" height="8" rx="2.5" />
      <path d="M7 8v3M10 8v4M13 8v3M16 8v4" />
    </>
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3.2v3.6M16 3.2v3.6" />
    </>
  ),
  balanza: (
    <>
      <path d="M12 4v16M7 20h10M4 8l8-2 8 2" />
      <path d="M4 8 1.8 13a3 3 0 0 0 4.4 0zM20 8l-2.2 5a3 3 0 0 0 4.4 0z" />
    </>
  ),
  rayo: <path d="M13.5 2.5 5 13.5h5.5L10 21.5l8.5-11H13z" />,
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  carrito: (
    <>
      <circle cx="9.5" cy="20" r="1.4" />
      <circle cx="17.5" cy="20" r="1.4" />
      <path d="M2.5 3.5h2.8l2.6 11.3h10.4l2.2-8.3H6.4" />
    </>
  ),
  menu: <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />,
  cerrar: <path d="M6 6l12 12M18 6L6 18" />,
  flecha: <path d="M4 12h15M13 6l6 6-6 6" />,
  flechaIzq: <path d="M20 12H5M11 6l-6 6 6 6" />,
  chevron: <path d="M9 5.5 15.5 12 9 18.5" />,
  buscar: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  basura: (
    <>
      <path d="M4 6.5h16M9.5 6.5V4.2h5v2.3M6.5 6.5l1 14h9l1-14M10.5 10.5v6M13.5 10.5v6" />
    </>
  ),
  mas: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  estrella: (
    <path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z" />
  ),
  play: <path d="M8 5.2 19 12 8 18.8z" />,
  pin: (
    <>
      <path d="M12 21.5s7-6.2 7-11.1A7 7 0 0 0 5 10.4c0 4.9 7 11.1 7 11.1z" />
      <circle cx="12" cy="10.2" r="2.6" />
    </>
  ),
  telefono: (
    <path d="M7 3.5 9.5 8l-2 2a12 12 0 0 0 6.5 6.5l2-2 4.5 2.5v3a2 2 0 0 1-2.2 2C10.6 21.3 2.7 13.4 2 4.7A2 2 0 0 1 4 2.5h3z" />
  ),
  correo: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  whatsapp: (
    <path d="M12 2.8a9.1 9.1 0 0 0-7.8 13.8L3 21.2l4.8-1.2A9.1 9.1 0 1 0 12 2.8zm5 12.6c-.2.6-1.2 1.2-1.7 1.2-.5 0-1 .2-3.3-.8-2.8-1.2-4.5-4.1-4.6-4.3-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.3.1.2.1.6-.1 1.2z" />
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: (
    <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.3 0-3.9 1.4-3.9 4v2.2H8.5v3h2.8V21z" />
  ),
  panel: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </>
  ),
  caja: (
    <>
      <path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z" />
      <path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9" />
    </>
  ),
  etiqueta: (
    <>
      <path d="M3.5 3.5h7l10 10-7 7-10-10z" />
      <circle cx="7.5" cy="7.5" r="1.4" />
    </>
  ),
  megafono: (
    <>
      <path d="M4 9.5v5h3l8 4.5V5l-8 4.5z" />
      <path d="M18.5 9a4 4 0 0 1 0 6" />
    </>
  ),
  comentario: (
    <path d="M20.5 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 3.5v-15A2.5 2.5 0 0 1 6 3h12a2.5 2.5 0 0 1 2.5 2.5z" />
  ),
  ajustes: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1" />
    </>
  ),
  usuario: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c.6-4 3.6-6.2 7.5-6.2s6.9 2.2 7.5 6.2" />
    </>
  ),
  salir: <path d="M14 8V5.5a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2H12a2 2 0 0 0 2-2V16M9.5 12h11M17 8.5l3.5 3.5-3.5 3.5" />,
  imagen: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="m4 17 5-5 4 4 2.5-2.5 4.5 4.5" />
    </>
  ),
  grafico: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  fuego: (
    <path d="M12 3s4.5 3.8 4.5 8a4.5 4.5 0 0 1-9 0c0-1.3.5-2.4 1.2-3.3.2 1.6 1 2.4 1.8 2.4 1.2 0 1.5-1.5 1.5-3 0-1.6 0-3.2 0-4.1z" />
  ),
};

export default function Icon({ name, size = 22, strokeWidth = 1.7, className = '', ...rest }) {
  const content = paths[name];
  if (!content) return null;

  const filled = ['whatsapp', 'facebook', 'rayo', 'play', 'estrella', 'fuego'].includes(name);

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {content}
    </svg>
  );
}
