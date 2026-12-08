import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const serverEnvPath = join(rootDir, 'server', '.env');
const hasServerEnv = existsSync(serverEnvPath);

const serverEnv = { ...process.env };

if (!hasServerEnv) {
  console.log('\n[DEV] No server/.env file found. Starting with local in-memory MongoDB preview.');
  console.log('[DEV] For persistent MongoDB Atlas storage, copy server/.env.example to server/.env.\n');
  serverEnv.USE_MEMORY_DB = serverEnv.USE_MEMORY_DB || 'true';
  serverEnv.PORT = serverEnv.PORT || '5000';
  serverEnv.ADMIN_NAME = serverEnv.ADMIN_NAME || 'KMC Local Admin';
  serverEnv.ADMIN_EMAIL = serverEnv.ADMIN_EMAIL || 'admin@kmcedutech.com';
  serverEnv.ADMIN_PASSWORD = serverEnv.ADMIN_PASSWORD || 'KmcLocalDev123!';
  console.log(`[DEV] Local preview CRM Admin -> Email: ${serverEnv.ADMIN_EMAIL} | Password: ${serverEnv.ADMIN_PASSWORD}\n`);
}

function launchNode(name, cwd, args, env) {
  const child = spawn(process.execPath, args, {
    cwd,
    env,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.log(`[${name}] ${line}`);
    }
  });

  child.stderr.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.trim()) console.error(`[${name}] ${line}`);
    }
  });

  return child;
}

const serverProc = launchNode('SERVER', join(rootDir, 'server'), ['--watch', '--watch-path=src', 'src/index.js'], serverEnv);
const clientProc = launchNode(
  'CLIENT',
  join(rootDir, 'client'),
  [join(rootDir, 'client', 'node_modules', 'vite', 'bin', 'vite.js')],
  { ...process.env }
);

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

serverProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`[SERVER] exited with code ${code}`);
  }
});

clientProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`[CLIENT] exited with code ${code}`);
  }
});
