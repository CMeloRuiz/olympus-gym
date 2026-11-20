'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { position: 'asc' }] });
    res.json({ settings });
  })
);

const updateSchema = z.object({
  settings: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(60),
        value: z.string().max(2000),
      })
    )
    .min(1)
    .max(80),
});

router.put(
  '/',
  validateBody(updateSchema),
  asyncHandler(async (req, res) => {
    const keys = req.body.settings.map((setting) => setting.key);
    const existing = await prisma.siteSetting.findMany({ where: { key: { in: keys } } });
    const known = new Set(existing.map((setting) => setting.key));

    await Promise.all(
      req.body.settings
        .filter((setting) => known.has(setting.key))
        .map((setting) =>
          prisma.siteSetting.update({ where: { key: setting.key }, data: { value: setting.value } })
        )
    );

    const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { position: 'asc' }] });
    res.json({ settings, updated: known.size });
  })
);

module.exports = router;
