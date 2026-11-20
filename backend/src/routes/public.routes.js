'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { contains } = require('../lib/db');
const { ApiError, asyncHandler } = require('../lib/http');
const { validateBody, validateQuery } = require('../middleware/validate');
const {
  serializeProduct,
  serializePlan,
  serializeAnnouncement,
  serializeTestimonial,
  serializeOrder,
  settingsToObject,
} = require('../lib/serialize');

const router = express.Router();

const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' } },
};

const SORTS = {
  relevancia: [{ featured: 'desc' }, { position: 'asc' }, { createdAt: 'desc' }],
  'precio-asc': [{ priceCop: 'asc' }],
  'precio-desc': [{ priceCop: 'desc' }],
  nombre: [{ name: 'asc' }],
  nuevos: [{ createdAt: 'desc' }],
};

/* --------------------------------- Ajustes -------------------------------- */

router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.siteSetting.findMany({ orderBy: { position: 'asc' } });
    res.json({ settings: settingsToObject(rows) });
  })
);

/* ------------------------------- Categorias ------------------------------- */

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { active: true } } } } },
    });

    res.json({
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        productCount: category._count.products,
      })),
    });
  })
);

/* -------------------------------- Productos ------------------------------- */

const productQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  sort: z.enum(['relevancia', 'precio-asc', 'precio-desc', 'nombre', 'nuevos']).default('relevancia'),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(48).default(12),
  featured: z.enum(['true', 'false']).optional(),
});

router.get(
  '/products',
  validateQuery(productQuerySchema),
  asyncHandler(async (req, res) => {
    const { search, category, sort, page, perPage, featured } = req.validatedQuery;

    const where = { active: true };
    if (category && category !== 'todas') where.category = { slug: category };
    if (featured === 'true') where.featured = true;
    if (search) {
      where.OR = [
        { name: contains(search) },
        { description: contains(search) },
        { brand: contains(search) },
      ];
    }

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy: SORTS[sort],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
    ]);

    res.json({
      products: products.map(serializeProduct),
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.max(1, Math.ceil(total / perPage)),
      },
    });
  })
);

router.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug, active: true },
      include: PRODUCT_INCLUDE,
    });

    if (!product) throw ApiError.notFound('Ese producto no esta disponible.');

    const related = await prisma.product.findMany({
      where: { categoryId: product.categoryId, active: true, NOT: { id: product.id } },
      include: PRODUCT_INCLUDE,
      take: 4,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    res.json({
      product: serializeProduct(product),
      related: related.map(serializeProduct),
    });
  })
);

/* ---------------------------------- Planes -------------------------------- */

router.get(
  '/plans',
  asyncHandler(async (_req, res) => {
    const plans = await prisma.plan.findMany({
      where: { active: true },
      orderBy: [{ position: 'asc' }, { priceCop: 'asc' }],
    });
    res.json({ plans: plans.map(serializePlan) });
  })
);

/* -------------------------- Jornadas y novedades -------------------------- */

router.get(
  '/announcements',
  asyncHandler(async (_req, res) => {
    const announcements = await prisma.announcement.findMany({
      where: { active: true },
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ announcements: announcements.map(serializeAnnouncement) });
  })
);

/* ------------------------------- Testimonios ------------------------------ */

router.get(
  '/testimonials',
  asyncHandler(async (_req, res) => {
    const testimonials = await prisma.testimonial.findMany({
      where: { active: true },
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ testimonials: testimonials.map(serializeTestimonial) });
  })
);

/* ----------------- Carga inicial del inicio (una sola llamada) ------------ */

router.get(
  '/bootstrap',
  asyncHandler(async (_req, res) => {
    const [settingRows, plans, announcements, testimonials, featured, categories] = await Promise.all([
      prisma.siteSetting.findMany({ orderBy: { position: 'asc' } }),
      prisma.plan.findMany({ where: { active: true }, orderBy: [{ position: 'asc' }, { priceCop: 'asc' }] }),
      prisma.announcement.findMany({
        where: { active: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
        take: 6,
      }),
      prisma.testimonial.findMany({
        where: { active: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.product.findMany({
        where: { active: true, featured: true },
        include: PRODUCT_INCLUDE,
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
        take: 4,
      }),
      prisma.category.findMany({ where: { active: true }, orderBy: { position: 'asc' }, take: 12 }),
    ]);

    res.json({
      settings: settingsToObject(settingRows),
      plans: plans.map(serializePlan),
      announcements: announcements.map(serializeAnnouncement),
      testimonials: testimonials.map(serializeTestimonial),
      featuredProducts: featured.map(serializeProduct),
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
      })),
    });
  })
);

/* --------------------------------- Pedidos -------------------------------- */

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados pedidos seguidos. Intenta de nuevo en unos minutos.' },
});

const orderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, 'Escribe tu nombre completo.')
    .max(80, 'El nombre es demasiado largo.'),
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Escribe un telefono valido.')
    .max(20, 'El telefono es demasiado largo.')
    .regex(/^[0-9+()\s-]+$/, 'El telefono solo puede tener numeros.'),
  note: z.string().trim().max(400).optional().or(z.literal('')),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Tu carrito esta vacio.')
    .max(40),
});

function buildOrderCode() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OG-${stamp}-${random}`;
}

router.post(
  '/orders',
  orderLimiter,
  validateBody(orderSchema),
  asyncHandler(async (req, res) => {
    const { customerName, customerPhone, note, items } = req.body;

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((item) => item.productId) }, active: true },
      select: { id: true, name: true, priceCop: true, inStock: true, stock: true },
    });

    const byId = new Map(products.map((product) => [product.id, product]));
    const lines = [];

    for (const item of items) {
      const product = byId.get(item.productId);
      if (!product) throw ApiError.badRequest('Uno de los productos ya no esta disponible.');
      if (!product.inStock || product.stock <= 0) {
        throw ApiError.badRequest(`"${product.name}" esta agotado por el momento.`);
      }
      lines.push({
        productId: product.id,
        productName: product.name,
        unitPriceCop: product.priceCop,
        quantity: item.quantity,
        subtotalCop: product.priceCop * item.quantity,
      });
    }

    const totalCop = lines.reduce((total, line) => total + line.subtotalCop, 0);

    const order = await prisma.order.create({
      data: {
        code: buildOrderCode(),
        customerName,
        customerPhone,
        note: note || null,
        totalCop,
        status: 'NUEVO',
        items: { create: lines },
      },
      include: { items: true },
    });

    res.status(201).json({ order: serializeOrder(order) });
  })
);

module.exports = router;
