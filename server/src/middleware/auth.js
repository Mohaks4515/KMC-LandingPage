import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/apiResponse.js';

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie('kmc_token', token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie('kmc_token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  });
}

export async function authenticate(req, res, next) {
  try {
    let token = req.cookies?.kmc_token || '';
    const authHeader = req.headers.authorization || '';
    if (!token && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }

    if (!token) {
      return next(new AppError('Authentication required. Please log in to CRM.', 401));
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub).select('-passwordHash');
    if (!user || !user.isActive) {
      return next(new AppError('User account is inactive or no longer exists.', 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(new AppError('Session expired or invalid token. Please log in again.', 401));
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}
