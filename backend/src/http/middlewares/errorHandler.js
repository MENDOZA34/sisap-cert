export function notFound(_req, _res, next) {
  const error = new Error('Ruta no encontrada.');
  error.status = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Error interno del servidor.',
    details: error.details || null
  });
}
