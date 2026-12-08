import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    status: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  let message = err.message || 'Internal server error';

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    message = `Duplicate value for ${field}. This ${field} already exists.`;
  }

  if (err.name === 'CastError') {
    message = 'Invalid identifier format.';
    return sendError(res, { status: 400, message });
  }

  if (status >= 500) {
    console.error('[Error]', err);
  }

  return sendError(res, {
    status,
    message: env.isProd && status >= 500 ? 'Something went wrong on the server.' : message,
    errors: err.errors || null,
  });
}
