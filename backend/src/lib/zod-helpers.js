'use strict';

const { z } = require('zod');

/**
 * Booleano tolerante: acepta true/false reales y tambien "true"/"false"/"1"/"0"
 * (util cuando el dato llega desde un formulario multipart).
 */
const boolish = z.preprocess((value) => {
  if (typeof value === 'string') return value === 'true' || value === '1';
  if (typeof value === 'number') return value === 1;
  return value;
}, z.boolean());

/** Texto opcional que convierte la cadena vacia en null. */
const optionalText = (max = 255) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value ? value : null));

module.exports = { boolish, optionalText };
