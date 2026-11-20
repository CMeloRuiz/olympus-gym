'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const upload = require('../../lib/upload');
const { uploadImage, deleteImage } = require('../../lib/storage');
const { ApiError, asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { boolish, optionalText } = require('../../lib/zod-helpers');
const { serializeAnnouncement } = require('../../lib/serialize');

const router = express.Router();

const announcementSchema = z.object({
  title: z.string().trim().min(3, 'El titulo es obligatorio.').max(120),
  description: z.string().trim().min(10, 'Escribe una descripcion.').max(800),
  eventDate: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value ? new Date(value) : null))
    .refine((value) => value === null || !Number.isNaN(value.getTime()), 'Fecha invalida.'),
  eventTime: optionalText(60),
  note: optionalText(200),
  ctaLabel: optionalText(40),
  ctaUrl: optionalText(300),
  active: boolish.default(true),
  position: z.coerce.number().int().min(0).max(99).default(0),
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const announcements = await prisma.announcement.findMany({
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ announcements: announcements.map(serializeAnnouncement) });
  })
);

router.post(
  '/',
  validateBody(announcementSchema),
  asyncHandler(async (req, res) => {
    const announcement = await prisma.announcement.create({ data: req.body });
    res.status(201).json({ announcement: serializeAnnouncement(announcement) });
  })
);

router.put(
  '/:id',
  validateBody(announcementSchema),
  asyncHandler(async (req, res) => {
    const announcement = await prisma.announcement.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json({ announcement: serializeAnnouncement(announcement) });
  })
);

/** Imagen opcional de la jornada. */
router.post(
  '/:id/image',
  upload.single('image'),
  asyncHandler(async (req, res) => {
    const existing = await prisma.announcement.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Novedad no encontrada.');
    if (!req.file) throw ApiError.badRequest('Selecciona una imagen.');

    const stored = await uploadImage(req.file, 'announcements');
    if (existing.imagePath) await deleteImage(existing.imagePath);

    const announcement = await prisma.announcement.update({
      where: { id: existing.id },
      data: { imageUrl: stored.url, imagePath: stored.path },
    });
    res.json({ announcement: serializeAnnouncement(announcement) });
  })
);

router.delete(
  '/:id/image',
  asyncHandler(async (req, res) => {
    const existing = await prisma.announcement.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Novedad no encontrada.');

    if (existing.imagePath) await deleteImage(existing.imagePath);
    const announcement = await prisma.announcement.update({
      where: { id: existing.id },
      data: { imageUrl: null, imagePath: null },
    });
    res.json({ announcement: serializeAnnouncement(announcement) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.announcement.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Novedad no encontrada.');

    if (existing.imagePath) await deleteImage(existing.imagePath);
    await prisma.announcement.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  })
);

module.exports = router;
