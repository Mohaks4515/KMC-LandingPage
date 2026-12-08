import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from './env.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cachedMongod = join(
  __dirname,
  '..',
  '..',
  'node_modules',
  '.cache',
  'mongodb-memory-server',
  'mongod-x64-win32-7.0.24.exe'
);

let memoryServer = null;

export async function connectDatabase({ uriOverride, dbPath } = {}) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = uriOverride || (env.nodeEnv === 'test' ? '' : env.mongodbUri);

  if (!uri && (env.useMemoryDb || env.nodeEnv === 'test')) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const opts = {};
    if (dbPath) {
      opts.instance = { dbPath, storageEngine: 'wiredTiger' };
    }
    if (existsSync(cachedMongod)) {
      opts.binary = { systemBinary: cachedMongod };
    }
    memoryServer = await MongoMemoryServer.create(opts);
    uri = memoryServer.getUri();
    console.log('[DB] Connected to local MongoMemoryServer instance');
  }

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not configured. Set MONGODB_URI in server/.env (or set USE_MEMORY_DB=true for local offline preview).'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[DB] MongoDB connected (${mongoose.connection.name})`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
