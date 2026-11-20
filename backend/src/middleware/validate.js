'use strict';

const { ApiError } = require('../lib/http');

/** Valida req.body contra un esquema zod y lo reemplaza por el resultado tipado. */
const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(
      ApiError.badRequest(
        'Revisa los datos enviados.',
        result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))
      )
    );
  }
  req.body = result.data;
  return next();
};

/** Igual que validateBody pero para req.query. */
const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(
      ApiError.badRequest(
        'Parametros de busqueda invalidos.',
        result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))
      )
    );
  }
  req.validatedQuery = result.data;
  return next();
};

module.exports = { validateBody, validateQuery };
