'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { contains } = require('../../lib/db');
const { ApiError, asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { serializeOrder } = require('../../lib/serialize');

const router = express.Router();

const STATUSES = ['NUEVO', 'CONTACTADO', 'ENTREGADO', 'CANCELADO'];

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Math.max(5, Number(req.query.perPage) || 10));
    const status = String(req.query.status || '').toUpperCase();
    const search = String(req.query.search || '').trim();

    const where = {};
    if (STATUSES.includes(status)) where.status = status;
    if (search) {
      where.OR = [
        { code: contains(search) },
        { customerName: contains(search) },
        { customerPhone: contains(search) },
      ];
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
    ]);

    res.json({
      orders: orders.map(serializeOrder),
      pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!order) throw ApiError.notFound('Pedido no encontrado.');
    res.json({ order: serializeOrder(order) });
  })
);

const statusSchema = z.object({ status: z.enum(STATUSES) });

router.patch(
  '/:id',
  validateBody(statusSchema),
  asyncHandler(async (req, res) => {
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
      include: { items: true },
    });
    res.json({ order: serializeOrder(order) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.order.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

module.exports = router;
