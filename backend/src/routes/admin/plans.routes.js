'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { ApiError, asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { uniqueSlug } = require('../../lib/slug');
const { boolish, optionalText } = require('../../lib/zod-helpers');
const { serializePlan } = require('../../lib/serialize');

const router = express.Router();

const planSchema = z.object({
  name: z.string().trim().min(2, 'El nombre del plan es obligatorio.').max(60),
  priceCop: z.coerce.number().int().min(0).max(99999999),
  period: z.string().trim().min(1).max(30).default('mes'),
  description: optionalText(300),
  benefits: z.array(z.string().trim().min(1).max(140)).max(12).default([]),
  highlighted: boolish.default(false),
  badge: optionalText(40),
  position: z.coerce.number().int().min(0).max(99).default(0),
  active: boolish.default(true),
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const plans = await prisma.plan.findMany({ orderBy: [{ position: 'asc' }, { priceCop: 'asc' }] });
    res.json({ plans: plans.map(serializePlan) });
  })
);

router.post(
  '/',
  validateBody(planSchema),
  asyncHandler(async (req, res) => {
    const plan = await prisma.plan.create({
      data: {
        ...req.body,
        slug: await uniqueSlug(prisma, 'plan', req.body.name),
        benefits: JSON.stringify(req.body.benefits),
      },
    });
    res.status(201).json({ plan: serializePlan(plan) });
  })
);

router.put(
  '/:id',
  validateBody(planSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.plan.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Plan no encontrado.');

    const plan = await prisma.plan.update({
      where: { id: existing.id },
      data: {
        ...req.body,
        slug:
          req.body.name === existing.name
            ? existing.slug
            : await uniqueSlug(prisma, 'plan', req.body.name, existing.id),
        benefits: JSON.stringify(req.body.benefits),
      },
    });
    res.json({ plan: serializePlan(plan) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.plan.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

module.exports = router;
