'use strict';

const jwt = require('jsonwebtoken');
const env = require('../lib/env');
const prisma = require('../lib/prisma');
const { ApiError, asyncHandler } = require('../lib/http');

/** Firma el token de sesion del administrador. */
function signToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Protege las rutas /api/admin/*.
 * La sesion viaja como Bearer token en la cabecera Authorization.
 */
const requireAdmin = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) throw ApiError.unauthorized('Inicia sesion para continuar.');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('La sesion expiro. Vuelve a iniciar sesion.');
  }

  const admin = await prisma.admin.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true },
  });

  if (!admin) throw ApiError.unauthorized('La sesion ya no es valida.');

  req.admin = admin;
  next();
});

module.exports = { signToken, requireAdmin };
