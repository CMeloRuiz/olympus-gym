'use strict';

const express = require('express');
const prisma = require('../../lib/prisma');
const { asyncHandler } = require('../../lib/http');
const { requireAdmin } = require('../../middleware/auth');
const { serializeOrder } = require('../../lib/serialize');

const router = express.Router();

// Todo lo que cuelga de aqui exige sesion de administrador.
router.use(requireAdmin);

/** Tarjetas del dashboard. */
router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [products, activeProducts, outOfStock, categories, newOrders, monthOrders, totalOrders, revenue, latest] =
      await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { active: true } }),
        prisma.product.count({ where: { OR: [{ inStock: false }, { stock: { lte: 0 } }] } }),
        prisma.category.count(),
        prisma.order.count({ where: { status: 'NUEVO' } }),
        prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
        prisma.order.count(),
        prisma.order.aggregate({
          _sum: { totalCop: true },
          where: { status: { in: ['NUEVO', 'CONTACTADO', 'ENTREGADO'] }, createdAt: { gte: startOfMonth } },
        }),
        prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' }, take: 6 }),
      ]);

    res.json({
      stats: {
        products,
        activeProducts,
        outOfStock,
        categories,
        newOrders,
        monthOrders,
        totalOrders,
        monthRevenueCop: revenue._sum.totalCop || 0,
      },
      latestOrders: latest.map(serializeOrder),
    });
  })
);

router.use('/products', require('./products.routes'));
router.use('/categories', require('./categories.routes'));
router.use('/plans', require('./plans.routes'));
router.use('/announcements', require('./announcements.routes'));
router.use('/testimonials', require('./testimonials.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/settings', require('./settings.routes'));

module.exports = router;
