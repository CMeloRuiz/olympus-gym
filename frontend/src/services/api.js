/**
 * Cliente HTTP del proyecto.
 *
 * La sesion del administrador viaja como Bearer token en la cabecera
 * Authorization y se guarda en localStorage. Se eligio Bearer (y no cookie
 * httpOnly) porque en Render el frontend y el backend quedan en dominios
 * distintos, donde las cookies de terceros son poco confiables.
 */

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const TOKEN_KEY = 'olympus_admin_token';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/* -------------------------------- Sesion --------------------------------- */

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* modo privado del navegador: la sesion dura lo que la pestana */
  }
}

/* --------------------------------- Fetch --------------------------------- */

async function request(path, { method = 'GET', body, auth = false, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData && body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexion.', 0);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = (data && data.error) || 'Ocurrio un error inesperado.';
    if (response.status === 401 && auth) setToken(null);
    throw new ApiError(message, response.status, data && data.details);
  }

  return data;
}

/** Convierte un objeto en query string omitiendo valores vacios. */
function toQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

/** Las imagenes guardadas en el backend llegan como /uploads/... */
export function resolveImage(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  return url;
}

/* ------------------------------ API publica ------------------------------ */

export const publicApi = {
  bootstrap: () => request('/api/public/bootstrap'),
  settings: () => request('/api/public/settings'),
  categories: () => request('/api/public/categories'),
  products: (params) => request(`/api/public/products${toQuery(params)}`),
  product: (slug) => request(`/api/public/products/${encodeURIComponent(slug)}`),
  plans: () => request('/api/public/plans'),
  announcements: () => request('/api/public/announcements'),
  testimonials: () => request('/api/public/testimonials'),
  createOrder: (payload) => request('/api/public/orders', { method: 'POST', body: payload }),
};

/* ------------------------------- API admin ------------------------------- */

const auth = { auth: true };

export const adminApi = {
  login: (payload) => request('/api/admin/auth/login', { method: 'POST', body: payload }),
  me: () => request('/api/admin/auth/me', auth),
  changePassword: (payload) =>
    request('/api/admin/auth/password', { method: 'POST', body: payload, ...auth }),

  stats: () => request('/api/admin/stats', auth),

  products: (params) => request(`/api/admin/products${toQuery(params)}`, auth),
  product: (id) => request(`/api/admin/products/${id}`, auth),
  createProduct: (payload) => request('/api/admin/products', { method: 'POST', body: payload, ...auth }),
  updateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: payload, ...auth }),
  patchProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PATCH', body: payload, ...auth }),
  deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE', ...auth }),
  uploadProductImages: (id, formData) =>
    request(`/api/admin/products/${id}/images`, {
      method: 'POST',
      body: formData,
      isFormData: true,
      ...auth,
    }),
  deleteProductImage: (id, imageId) =>
    request(`/api/admin/products/${id}/images/${imageId}`, { method: 'DELETE', ...auth }),
  reorderProductImages: (id, imageIds) =>
    request(`/api/admin/products/${id}/images/order`, { method: 'PATCH', body: { imageIds }, ...auth }),

  categories: () => request('/api/admin/categories', auth),
  createCategory: (payload) => request('/api/admin/categories', { method: 'POST', body: payload, ...auth }),
  updateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: payload, ...auth }),
  deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: 'DELETE', ...auth }),

  plans: () => request('/api/admin/plans', auth),
  createPlan: (payload) => request('/api/admin/plans', { method: 'POST', body: payload, ...auth }),
  updatePlan: (id, payload) => request(`/api/admin/plans/${id}`, { method: 'PUT', body: payload, ...auth }),
  deletePlan: (id) => request(`/api/admin/plans/${id}`, { method: 'DELETE', ...auth }),

  announcements: () => request('/api/admin/announcements', auth),
  createAnnouncement: (payload) =>
    request('/api/admin/announcements', { method: 'POST', body: payload, ...auth }),
  updateAnnouncement: (id, payload) =>
    request(`/api/admin/announcements/${id}`, { method: 'PUT', body: payload, ...auth }),
  deleteAnnouncement: (id) => request(`/api/admin/announcements/${id}`, { method: 'DELETE', ...auth }),
  uploadAnnouncementImage: (id, formData) =>
    request(`/api/admin/announcements/${id}/image`, {
      method: 'POST',
      body: formData,
      isFormData: true,
      ...auth,
    }),
  deleteAnnouncementImage: (id) =>
    request(`/api/admin/announcements/${id}/image`, { method: 'DELETE', ...auth }),

  testimonials: () => request('/api/admin/testimonials', auth),
  createTestimonial: (payload) =>
    request('/api/admin/testimonials', { method: 'POST', body: payload, ...auth }),
  updateTestimonial: (id, payload) =>
    request(`/api/admin/testimonials/${id}`, { method: 'PUT', body: payload, ...auth }),
  deleteTestimonial: (id) => request(`/api/admin/testimonials/${id}`, { method: 'DELETE', ...auth }),

  orders: (params) => request(`/api/admin/orders${toQuery(params)}`, auth),
  order: (id) => request(`/api/admin/orders/${id}`, auth),
  updateOrderStatus: (id, status) =>
    request(`/api/admin/orders/${id}`, { method: 'PATCH', body: { status }, ...auth }),
  deleteOrder: (id) => request(`/api/admin/orders/${id}`, { method: 'DELETE', ...auth }),

  settings: () => request('/api/admin/settings', auth),
  updateSettings: (settings) => request('/api/admin/settings', { method: 'PUT', body: { settings }, ...auth }),
};

export { API_URL };
