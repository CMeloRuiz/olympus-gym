'use strict';

const env = require('../lib/env');
const { ApiError } = require('../lib/http');

function notFound(_req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // Errores conocidos de Prisma
  if (err && err.code === 'P2002') {
    return res.status(409).json({ error: 'Ya existe un registro con ese valor unico.' });
  }
  if (err && err.code === 'P2025') {
    return res.status(404).json({ error: 'El registro no existe o ya fue eliminado.' });
  }
  if (err && err.code === 'P2003') {
    return res.status(409).json({
      error: 'No se puede eliminar: hay registros relacionados que dependen de este.',
    });
  }

  // Errores de multer
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'La imagen supera el maximo de 3 MB.' });
  }
  if (err && err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({ error: 'Demasiadas imagenes en una sola carga.' });
  }

  if (err && err.message === 'ORIGIN_NOT_ALLOWED') {
    return res.status(403).json({ error: 'Origen no autorizado.' });
  }

  if (!env.isProduction) {
    // En desarrollo mostramos la causa real para poder depurar.
    console.error(err);
    return res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }

  console.error(`[error] ${err && err.message}`);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { notFound, errorHandler };
