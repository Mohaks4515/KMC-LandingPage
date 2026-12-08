export function sendSuccess(res, { status = 200, message = 'OK', data = null, meta = null } = {}) {
  const payload = { success: true, message, data };
  if (meta !== null) payload.meta = meta;
  return res.status(status).json(payload);
}

export function sendError(res, { status = 500, message = 'Internal server error', errors = null } = {}) {
  const payload = { success: false, message };
  if (errors !== null) payload.errors = errors;
  return res.status(status).json(payload);
}

export class AppError extends Error {
  constructor(message, status = 400, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
