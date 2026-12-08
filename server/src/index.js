import { env, validateEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureSeedData } from './seed/seedDatabase.js';
import { createApp } from './app.js';

async function bootstrap() {
  validateEnv();
  await connectDatabase();
  await ensureSeedData();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Server] KMC Edutech API listening on port ${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
