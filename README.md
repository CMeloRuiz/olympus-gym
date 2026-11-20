# Olympus Gym — sitio web + tienda + panel administrativo

Propuesta comercial desarrollada por **ColdevIA** para **Olympus Gym** (Villapinzón, Cundinamarca).

Incluye el sitio público del gimnasio, una tienda virtual de suplementos con pedidos por
WhatsApp, y un panel administrativo en `/admin` para que los dueños gestionen todo sin
tocar código.

- **Instagram del gimnasio:** [@olympusgym_vi](https://www.instagram.com/olympusgym_vi/)
- **Facebook:** Olympus Gym

---

## 1. Qué incluye

### Sitio público

| Ruta | Descripción |
|---|---|
| `/` | Inicio con 12 secciones (hero, métricas, por qué Olympus, nosotros, servicios, jornadas, experiencia, tienda destacada, planes, testimonios, ubicación, CTA) |
| `/tienda` | Catálogo con búsqueda en vivo, filtros por categoría, orden y paginación (12 por página) |
| `/tienda/:slug` | Detalle de producto con galería, disponibilidad y relacionados |
| `/carrito` | Carrito completo con el formulario de pedido |
| `*` | Página 404 con la identidad de la marca |

Además: carrito lateral (drawer) con contador en el header, botón flotante de WhatsApp en
todas las páginas y anclas de navegación (`#nosotros`, `#servicios`, `#planes`, `#contacto`).

### Panel administrativo (`/admin`)

- **Dashboard** con totales de productos, agotados, pedidos nuevos, pedidos del mes y últimos pedidos.
- **Productos**: tabla con búsqueda, filtros y paginación; crear, editar, eliminar, activar/ocultar, destacar, marcar agotado y subir hasta 4 imágenes.
- **Categorías**, **Planes**, **Jornadas y novedades**, **Testimonios**: CRUD completo.
- **Pedidos**: lista con estados (Nuevo, Contactado, Entregado, Cancelado), detalle y botón para escribirle al cliente por WhatsApp.
- **Ajustes del sitio**: textos del hero, métricas, horarios, dirección, teléfono, redes y URL del video.
- **Mi cuenta**: cambio de contraseña.

### Cómo funciona el pedido

No hay pasarela de pago. Al pulsar **Solicitar por WhatsApp**:

1. Se piden nombre y teléfono (validados).
2. El pedido se **guarda en la base de datos** (`orders` + `order_items`) con un código tipo `OG-20260320-A1B2`.
3. Se abre `wa.me/<número>` con el detalle y el total ya escritos.

Si el navegador bloquea la ventana emergente, la confirmación en pantalla muestra un botón
para abrir WhatsApp manualmente. **El pedido queda registrado aunque el cliente nunca envíe
el mensaje**, así que el gimnasio siempre lo ve en su panel.

---

## 2. Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + React Router. **CSS puro** (sin Tailwind, Bootstrap ni librerías de UI). Animaciones con CSS + `IntersectionObserver` |
| Backend | Node.js + Express |
| Base de datos | PostgreSQL de Supabase, con Prisma como ORM |
| Imágenes | Supabase Storage (bucket `products`), vía `@supabase/supabase-js` solo en el backend |
| Auth | Tabla `admins` propia, `bcryptjs` + JWT |
| Despliegue | Render (Static Site + Web Service) |

```
olympus-gym/
├── frontend/     Vite + React
├── backend/      Express + Prisma
├── render.yaml   Blueprint de despliegue
├── .gitignore
└── README.md
```

### Decisiones técnicas (tomadas y documentadas)

1. **La sesión del admin viaja como Bearer token**, no como cookie httpOnly. En Render el
   frontend y el backend quedan en dominios distintos, y las cookies de terceros son poco
   confiables en los navegadores actuales. El token se guarda en `localStorage` y se envía
   en `Authorization: Bearer ...`. Las rutas `/api/admin/*` están protegidas por middleware
   y el login tiene rate limit (10 intentos / 15 min por IP).
2. **`bcryptjs` en vez de `bcrypt`.** Es la misma API pero en JavaScript puro: no necesita
   compilación nativa, lo que evita fallos de build en Render y en Windows.
3. **Almacenamiento de imágenes con respaldo local.** Si `SUPABASE_URL` y
   `SUPABASE_SERVICE_ROLE_KEY` están vacías, las imágenes se guardan en `backend/uploads/`
   y se sirven desde `/uploads`. Así se puede trabajar en local sin configurar la nube; en
   producción basta con llenar las variables para que use Supabase Storage.
4. **Desarrollo local sin Supabase.** `npm run db:local` genera una copia del esquema en
   SQLite (`prisma/schema.sqlite.prisma`) a partir de `schema.prisma`. El esquema evita
   enums y arrays nativos justamente para funcionar igual en los dos motores. Los beneficios
   de los planes se guardan como JSON en una columna de texto por la misma razón.
5. **Los precios se guardan como enteros en COP** (`189000`), nunca como decimales.

---

## 3. Correrlo en local

Requisitos: **Node.js 18 o superior** y Git.

### 3.1 Opción rápida — sin crear nada en la nube (SQLite)

```bash
# Backend
cd backend
cp .env.example .env          # en Windows PowerShell: copy .env.example .env
npm install
npm run db:local              # crea prisma/dev.db con todas las tablas
npm run seed                  # datos de ejemplo + usuario administrador
npm run dev                   # http://localhost:4000
```

```bash
# Frontend (en otra terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

Entra al panel en <http://localhost:5173/admin/login> con el `ADMIN_EMAIL` y
`ADMIN_PASSWORD` que pusiste en `backend/.env`.

### 3.2 Opción con Supabase desde el primer día

Haz primero el **paso 5 (Supabase)**, llena `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY` en `backend/.env` y luego:

```bash
cd backend
npm install
npm run db:push               # crea las tablas en Supabase
npm run seed
npm run dev
```

### 3.3 Scripts disponibles

| Carpeta | Comando | Qué hace |
|---|---|---|
| backend | `npm run dev` | API con recarga automática |
| backend | `npm start` | API en modo producción |
| backend | `npm run db:local` | Genera el esquema SQLite y crea `prisma/dev.db` |
| backend | `npm run db:push` | Aplica el esquema a Postgres/Supabase |
| backend | `npm run db:studio` | Abre Prisma Studio para ver los datos |
| backend | `npm run seed` | Crea los datos de ejemplo que falten (no pisa lo editado) |
| backend | `npm run seed:reset` | **Borra** catálogo, planes, novedades, testimonios, ajustes y pedidos, y los vuelve a crear |
| frontend | `npm run dev` | Sitio en modo desarrollo |
| frontend | `npm run build` | Build de producción en `frontend/dist` |
| frontend | `npm run preview` | Sirve el build para revisarlo |

> Si cambias entre SQLite y Postgres, vuelve a generar el cliente de Prisma:
> `npm run db:local` para SQLite, o `npm run prisma:generate` para Postgres.

---

## 4. Datos de ejemplo que hay que reemplazar

Todo esto es contenido de demostración para la presentación. **Nada de esto es información
real del gimnasio** y se cambia desde el panel, sin tocar código.

| Qué | Dónde se cambia | Estado |
|---|---|---|
| **Precios de los planes** (Básico $65.000, Olympus $85.000, Premium $120.000) | `/admin/planes` | ⚠️ Inventados — confirmar con el cliente |
| **Métricas** (350+ afiliados, 8 años, 6 instructores, 14 horas) | `/admin/ajustes` → Métricas | ⚠️ Inventadas — confirmar con el cliente |
| **Catálogo de 25 productos y sus precios** | `/admin/productos` | ⚠️ Ejemplo — reemplazar por el catálogo real de Canva |
| **Dirección** (Calle 4 # 3-45, centro de Villapinzón) | `/admin/ajustes` → Contacto | ⚠️ Aproximada — confirmar dirección exacta |
| **Número de WhatsApp** (`573000000000`) | `/admin/ajustes` + `WHATSAPP_NUMBER` y `VITE_WHATSAPP_NUMBER` | ⚠️ De relleno |
| **Teléfono y correo** | `/admin/ajustes` → Contacto | ⚠️ De relleno |
| **Horarios** | `/admin/ajustes` → Horarios | ⚠️ Estimados |
| **Testimonios** (6) | `/admin/testimonios` | ⚠️ Escritos como ejemplo, no son clientes reales |
| **Enlace de Facebook** | `/admin/ajustes` → Contacto | ⚠️ Apunta a una búsqueda, falta la URL de la página |
| **Fotografías** | `frontend/public/img/` | ⚠️ Banco de imágenes — reemplazar por fotos reales |
| **Jornadas** (toma de medidas, entrenar acompañado) | `/admin/novedades` | ✅ Tomadas de su Instagram, verificar fechas |

### Cómo cargar el catálogo real

1. Entra a `/admin/categorias` y ajusta las categorías (vienen 9 creadas).
2. En `/admin/productos` elimina los de ejemplo y crea los reales, o edítalos uno por uno.
3. Cada producto admite hasta **4 imágenes** (JPG, PNG, WebP o AVIF, máximo 3 MB cada una),
   se reordenan con las flechas y la primera es la que se ve en la tienda.
4. Si prefieres partir de cero: `npm run seed:reset` borra el catálogo de ejemplo, o
   edita la lista `products` en `backend/prisma/seed.js` y vuelve a correrlo.

### Cómo cambiar los logos

Los dos archivos están en `frontend/public/brand/`:

- `olympus-logo-oscuro.png` — fondo transparente, se usa en header, footer, hero, favicon y
  login del panel (el sitio es oscuro, así que es el que se ve siempre).
- `olympus-logo-claro.png` — versión con fondo blanco, para impresos o PDF.

El favicon (`favicon-32/180/512.png`) y la imagen para compartir en redes (`og-image.png`)
se generaron a partir del logo oscuro. Si cambia el logo, hay que regenerarlos.

### Créditos de las fotografías

Todas son de **Unsplash** ([licencia Unsplash](https://unsplash.com/license), uso comercial
permitido, sin atribución obligatoria) y están **pendientes de reemplazo por fotos reales
del gimnasio**.

| Archivo | Dónde se usa | Origen (Unsplash) |
|---|---|---|
| `img/hero-olympus.webp` | Hero del inicio | `photo-1637430308606-86576d8fef3c` |
| `img/nosotros-olympus.webp` | Sección "Quiénes somos" | `photo-1593079831268-3381b0db4a77` |
| `img/experiencia-olympus.webp` | Bloque de experiencia/video | `photo-1669322779651-5ca89652492e` |
| `img/servicio-musculacion.webp` | Servicio: musculación | `photo-1576678927484-cc907957088c` |
| `img/servicio-cardio.webp` | Servicio: cardio | `photo-1633394782240-f81aba3f850d` |
| `img/servicio-funcional.webp` | Servicio: funcional | `photo-1601422407692-ec4eeec1d9b3` |
| `img/jornada-medidas.webp` | Jornada de medidas | `photo-1611077544775-6e72542a206f` |
| `img/jornada-acompanado.webp` | Promoción de acompañante | `photo-1649789248266-ef1c7f744f6f` |
| `img/productos/*.webp` | 12 imágenes del catálogo de ejemplo | Varias (ver `backend/prisma/seed.js`) |

Las fotos están en **WebP**, recortadas al tamaño en que se muestran, con `loading="lazy"`
y `alt` descriptivo. Si el cliente entrega fotos reales, basta con reemplazar los archivos
conservando los nombres.

---

## 5. Crear el proyecto en Supabase (paso manual)

1. Entra a <https://supabase.com> y crea un proyecto nuevo. Guarda la contraseña de la base
   de datos: solo se muestra una vez.
2. **Connection strings** → *Project Settings* → *Database*:
   - `DATABASE_URL` → la de **Connection pooling / Transaction** (puerto `6543`). Agrégale
     `?pgbouncer=true&connection_limit=1` al final.
   - `DIRECT_URL` → la **directa** (puerto `5432`). Prisma la usa para crear las tablas.
3. **Storage** → *New bucket* → nombre `products` → marca **Public bucket** (las imágenes
   de la tienda deben ser visibles para cualquiera).
4. **API keys** → *Project Settings* → *API*:
   - `SUPABASE_URL` → Project URL.
   - `SUPABASE_SERVICE_ROLE_KEY` → la clave `service_role`.
     ⚠️ **Esta clave solo va en el backend.** Nunca la pongas en una variable `VITE_`, no la
     subas al repositorio ni la compartas por chat.
5. Con las variables puestas en `backend/.env`, corre `npm run db:push` y después
   `npm run seed`.

---

## 6. Desplegar en Render

### 6.1 Con el blueprint (recomendado)

1. Sube el repositorio a GitHub.
2. En Render: **New → Blueprint** → conecta el repositorio. Render lee `render.yaml` y
   propone los dos servicios.
3. Te va a pedir las variables marcadas como `sync: false`. Llénalas con los valores de
   Supabase, el correo y la contraseña del admin, y el número de WhatsApp.
4. Como todavía no conoces las URLs finales, deja `CLIENT_ORIGIN` y `VITE_API_URL` con un
   valor temporal, deja que el primer despliegue termine, y luego corrígelas:
   - `CLIENT_ORIGIN` (API) = URL del Static Site, ej. `https://olympus-gym-web.onrender.com`
   - `VITE_API_URL` (sitio) = URL del Web Service, ej. `https://olympus-gym-api.onrender.com`
   Guarda y vuelve a desplegar **los dos** servicios (el frontend necesita rebuild porque
   las variables `VITE_` se incrustan en el build).
5. Crea el administrador y los datos iniciales. Desde tu máquina, apuntando al Supabase de
   producción: `cd backend && npm run seed`.

### 6.2 Manual, servicio por servicio

**Backend — Web Service**

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install && npx prisma db push --skip-generate` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Variables: `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET=products`, `JWT_SECRET`, `ADMIN_EMAIL`,
`ADMIN_PASSWORD`, `CLIENT_ORIGIN`, `WHATSAPP_NUMBER`.

**Frontend — Static Site**

| Campo | Valor |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Variables: `VITE_API_URL`, `VITE_WHATSAPP_NUMBER`.

Agrega la regla de reescritura **`/*` → `/index.html`** (tipo *Rewrite*). Sin eso, entrar
directo a `/tienda` o `/admin` devuelve 404.

> **Plan gratuito de Render:** el Web Service se duerme tras 15 minutos sin tráfico y la
> primera visita puede tardar ~30 segundos en responder. Para una demo con el cliente, abre
> el sitio un minuto antes.

### 6.3 Antes de publicar

- Cambia `https://olympusgym.com` por el dominio real en `frontend/index.html` (canonical),
  `frontend/public/sitemap.xml` y `frontend/public/robots.txt`.
- Entra a `/admin/cuenta` y cambia la contraseña del administrador.
- Revisa que `ADMIN_PASSWORD` del `.env` no sea la de ejemplo.

---

## 7. API

Base: `/api`. Todo lo que está bajo `/api/admin/*` exige `Authorization: Bearer <token>`.

### Públicas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio (lo usa Render) |
| GET | `/api/public/bootstrap` | Ajustes + planes + novedades + testimonios + destacados, en una sola llamada |
| GET | `/api/public/settings` | Ajustes del sitio |
| GET | `/api/public/categories` | Categorías con conteo de productos |
| GET | `/api/public/products` | `?search=&category=&sort=&page=&perPage=&featured=` |
| GET | `/api/public/products/:slug` | Producto + relacionados |
| GET | `/api/public/plans` · `/announcements` · `/testimonials` | Contenido del inicio |
| POST | `/api/public/orders` | Crea un pedido (rate limit: 20 cada 10 min por IP) |

### Administrativas

| Método | Ruta |
|---|---|
| POST | `/api/admin/auth/login` · GET `/auth/me` · POST `/auth/password` |
| GET | `/api/admin/stats` |
| GET/POST/PUT/PATCH/DELETE | `/api/admin/products` (+ `/:id/images`, `/:id/images/:imageId`, `/:id/images/order`) |
| GET/POST/PUT/DELETE | `/api/admin/categories` · `/plans` · `/announcements` (+ `/:id/image`) · `/testimonials` |
| GET/PATCH/DELETE | `/api/admin/orders` |
| GET/PUT | `/api/admin/settings` |

Seguridad: `helmet`, CORS restringido a `CLIENT_ORIGIN`, validación de toda la entrada con
`zod`, manejo centralizado de errores y `compression` + `morgan`.

---

## 8. Identidad visual

Tomada de las publicaciones de [@olympusgym_vi](https://www.instagram.com/olympusgym_vi/):
negro casi puro, fotografía de gimnasio muy oscurecida, tipografía en mayúsculas muy gruesa
y amarillo vibrante como único acento.

```css
--yellow:    #F0E60D   /* muestreado del logo real */
--black:     #0A0A0A
--surface:   #161616
--text:      #F5F5F5
--muted:     #A3A3A3
--danger:    #FF4D4D
--ok:        #3DDC84
```

- **Títulos:** Anton (mayúsculas, condensada). **Texto:** Montserrat. Ambas de Google Fonts
  con `display=swap`.
- Los titulares grandes resaltan **una sola palabra en amarillo**, como en sus posts.
- Tarjetas con borde amarillo fino y la esquina superior izquierda cortada, igual que los
  recuadros de fecha y hora del post de la jornada de medidas.
- Botón principal amarillo con texto negro que invierte colores al pasar el mouse; botón
  secundario con contorno amarillo.
- Íconos SVG propios dibujados en línea (mancuerna, báscula, cinta métrica, reloj,
  calendario, balanza), sin librerías externas.
- Mobile first, breakpoints 480 / 768 / 1024 / 1280, probado a 360 px de ancho.
- Respeta `prefers-reduced-motion`, foco visible, contraste AA y navegación por teclado.

---

## 9. Qué falta por definir con el cliente

1. Precios reales de los planes y qué incluye cada uno.
2. Catálogo real de productos (el diseño de Canva).
3. Dirección exacta y número de WhatsApp del gimnasio.
4. Fotografías propias del local, las máquinas y las clases.
5. Métricas reales: cuántos afiliados, desde qué año abrieron, cuántos instructores.
6. URL de la página de Facebook y, si tienen, un video para el bloque de experiencia
   (mientras tanto ese botón abre el Instagram).
7. Dominio propio para reemplazar la URL de Render.

---

Desarrollado por **ColdevIA**.
