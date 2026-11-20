'use strict';

/** Error de aplicacion con codigo HTTP y, opcionalmente, detalles de validacion. */
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }

  static badRequest(message = 'Solicitud invalida', details) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'No autorizado') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Acceso denegado') {
    return new ApiError(403, message);
  }

  static notFound(message = 'No encontrado') {
    return new ApiError(404, message);
  }

  static conflict(message = 'El recurso ya existe') {
    return new ApiError(409, message);
  }
}

/** Envuelve un handler async para que los errores lleguen al middleware de errores. */
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = { ApiError, asyncHandler };
