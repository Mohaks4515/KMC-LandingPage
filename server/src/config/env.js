import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (val) =>
  (val || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'kmc-dev-jwt-secret-change-in-production-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  frontendUrls: parseOrigins(process.env.FRONTEND_URL),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
  adminName: process.env.ADMIN_NAME || 'KMC Admin',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
};

export function validateEnv() {
  if (env.isProd && !env.mongodbUri) {
    throw new Error('MONGODB_URI must be set in production.');
  }
  if (env.isProd && (!env.jwtSecret || env.jwtSecret.length < 24)) {
    throw new Error('JWT_SECRET must be set (min 24 chars) in production.');
  }
}
