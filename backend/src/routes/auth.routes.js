'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { ApiError, asyncHandler } = require('../lib/http');
const { validateBody } = require('../middleware/validate');
const { signToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/** Limite de intentos de login por IP. */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Espera unos minutos antes de volver a intentar.' },
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo invalido.'),
  password: z.string().min(1, 'Escribe tu contrasena.').max(100),
});

router.post(
  '/login',
  loginLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { email } });

    // Mensaje generico: no revelamos si el correo existe.
    const invalid = ApiError.unauthorized('Correo o contrasena incorrectos.');
    if (!admin) {
      // Comparacion de relleno para que el tiempo de respuesta sea parecido.
      await bcrypt.compare(password, '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
      throw invalid;
    }

    const matches = await bcrypt.compare(password, admin.passwordHash);
    if (!matches) throw invalid;

    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });

    res.json({
      token: signToken(admin),
      admin: { id: admin.id, email: admin.email, name: admin.name },
    });
  })
);

router.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({ admin: req.admin });
  })
);

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Escribe tu contrasena actual.'),
    newPassword: z
      .string()
      .min(8, 'La nueva contrasena debe tener al menos 8 caracteres.')
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contrasenas no coinciden.',
    path: ['confirmPassword'],
  });

router.post(
  '/password',
  requireAdmin,
  validateBody(passwordSchema),
  asyncHandler(async (req, res) => {
    const admin = await prisma.admin.findUnique({ where: { id: req.admin.id } });
    const matches = await bcrypt.compare(req.body.currentPassword, admin.passwordHash);
    if (!matches) throw ApiError.badRequest('La contrasena actual no es correcta.');

    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await bcrypt.hash(req.body.newPassword, 12) },
    });

    res.json({ ok: true, message: 'Contrasena actualizada.' });
  })
);

module.exports = router;
