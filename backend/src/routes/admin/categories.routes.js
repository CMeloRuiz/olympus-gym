'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { ApiError, asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { uniqueSlug } = require('../../lib/slug');
const { boolish, optionalText } = require('../../lib/zod-helpers');

const router = express.Router();

const categorySchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(60),
  slug: z.string().trim().max(70).optional().or(z.literal('')),
  description: optionalText(300),
  position: z.coerce.number().int().min(0).max(999).default(0),
  active: boolish.default(true),
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true } } },
    });

    res.json({
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        position: category.position,
        active: category.active,
        productCount: category._count.products,
      })),
    });
  })
);

router.post(
  '/',
  validateBody(categorySchema),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.create({
      data: {
        name: req.body.name,
        slug: await uniqueSlug(prisma, 'category', req.body.slug || req.body.name),
        description: req.body.description,
        position: req.body.position,
        active: req.body.active,
      },
    });
    res.status(201).json({ category });
  })
);

router.put(
  '/:id',
  validateBody(categorySchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Categoria no encontrada.');

    const slugSource = req.body.slug || req.body.name;
    const slug =
      slugSource === existing.slug
        ? existing.slug
        : await uniqueSlug(prisma, 'category', slugSource, existing.id);

    const category = await prisma.category.update({
      where: { id: existing.id },
      data: {
        name: req.body.name,
        slug,
        description: req.body.description,
        position: req.body.position,
        active: req.body.active,
      },
    });
    res.json({ category });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const count = await prisma.product.count({ where: { categoryId: req.params.id } });
    if (count > 0) {
      throw ApiError.conflict(
        `No puedes eliminar esta categoria: tiene ${count} producto(s). Muevelos a otra categoria primero.`
      );
    }
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

module.exports = router;
