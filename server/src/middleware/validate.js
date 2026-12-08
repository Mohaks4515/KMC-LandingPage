import { ZodError } from 'zod';
import { sendError } from '../utils/apiResponse.js';

export function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.validatedBody = schema.parse(req.body);
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        const formatted = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return sendError(res, {
          status: 400,
          message: formatted[0]?.message || 'Validation failed',
          errors: formatted,
        });
      }
      return next(err);
    }
  };
}
