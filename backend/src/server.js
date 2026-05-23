import { app } from './app.js';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';

async function bootstrap() {
  await testConnection();
  app.listen(env.port, () => {
    console.log(`SISAP-CERT API escuchando en puerto ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('No se pudo iniciar el backend:', error.message);
  process.exit(1);
});
