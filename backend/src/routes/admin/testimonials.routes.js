'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { boolish, optionalText } = require('../../lib/zod-helpers');
const { serializeTestimonial } = require('../../lib/serialize');

const router = express.Router();

const testimonialSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(60),
  role: optionalText(60),
  message: z.string().trim().min(10, 'El testimonio es muy corto.').max(400),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  active: boolish.default(true),
  position: z.coerce.number().int().min(0).max(99).default(0),
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ testimonials: testimonials.map(serializeTestimonial) });
  })
);

router.post(
  '/',
  validateBody(testimonialSchema),
  asyncHandler(async (req, res) => {
    const testimonial = await prisma.testimonial.create({ data: req.body });
    res.status(201).json({ testimonial: serializeTestimonial(testimonial) });
  })
);

router.put(
  '/:id',
  validateBody(testimonialSchema),
  asyncHandler(async (req, res) => {
    const testimonial = await prisma.testimonial.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json({ testimonial: serializeTestimonial(testimonial) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.testimonial.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

module.exports = router;
