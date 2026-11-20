'use strict';

/** Los beneficios de un plan se guardan como JSON en texto (Postgres/SQLite). */
function parseBenefits(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function serializeImage(image) {
  return { id: image.id, url: image.url, alt: image.alt, position: image.position };
}

function serializeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    priceCop: product.priceCop,
    stock: product.stock,
    inStock: product.inStock && product.stock > 0,
    featured: product.featured,
    active: product.active,
    brand: product.brand,
    category: product.category
      ? { id: product.category.id, name: product.category.name, slug: product.category.slug }
      : null,
    categoryId: product.categoryId,
    images: (product.images || []).map(serializeImage),
    image: product.images && product.images.length ? product.images[0].url : null,
    createdAt: product.createdAt,
  };
}

function serializePlan(plan) {
  return {
    id: plan.id,
    name: plan.name,
    slug: plan.slug,
    priceCop: plan.priceCop,
    period: plan.period,
    description: plan.description,
    benefits: parseBenefits(plan.benefits),
    highlighted: plan.highlighted,
    badge: plan.badge,
    position: plan.position,
    active: plan.active,
  };
}

function serializeAnnouncement(announcement) {
  return {
    id: announcement.id,
    title: announcement.title,
    description: announcement.description,
    eventDate: announcement.eventDate,
    eventTime: announcement.eventTime,
    note: announcement.note,
    imageUrl: announcement.imageUrl,
    ctaLabel: announcement.ctaLabel,
    ctaUrl: announcement.ctaUrl,
    active: announcement.active,
    position: announcement.position,
  };
}

function serializeTestimonial(testimonial) {
  return {
    id: testimonial.id,
    name: testimonial.name,
    role: testimonial.role,
    message: testimonial.message,
    rating: testimonial.rating,
    active: testimonial.active,
    position: testimonial.position,
  };
}

function serializeOrder(order) {
  return {
    id: order.id,
    code: order.code,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    note: order.note,
    totalCop: order.totalCop,
    status: order.status,
    createdAt: order.createdAt,
    items: (order.items || []).map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      unitPriceCop: item.unitPriceCop,
      quantity: item.quantity,
      subtotalCop: item.subtotalCop,
    })),
    itemCount: (order.items || []).reduce((total, item) => total + item.quantity, 0),
  };
}

/** Convierte las filas de site_settings en un objeto plano { clave: valor }. */
function settingsToObject(rows) {
  return rows.reduce((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});
}

module.exports = {
  parseBenefits,
  serializeProduct,
  serializePlan,
  serializeAnnouncement,
  serializeTestimonial,
  serializeOrder,
  settingsToObject,
};
