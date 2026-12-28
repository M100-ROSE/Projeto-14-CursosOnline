require('dotenv').config();
require('reflect-metadata');
const { NestFactory } = require('@nestjs/core');
const mongoose = require('mongoose');
const { AppModule } = require('./src/app.module');
const { getJwtSecret } = require('./src/utils/jwtSecret');

function corsOrigin() {
  const configured = process.env.CORS_ORIGIN;
  if (!configured) return true;
  const origins = configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length ? origins : true;
}

async function connectDb(uri) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://localhost:27017/cursosonline_db';
  await mongoose.connect(mongoUri);
  return mongoose.connection;
}

async function createApp({ logger = true } = {}) {
  const app = await NestFactory.create(AppModule, { logger });
  app.enableCors({ origin: corsOrigin() });
  return app;
}

async function bootstrap() {
  getJwtSecret();
  const app = await createApp();
  await connectDb();
  const port = process.env.PORT || 5000;
  await app.listen(port, '0.0.0.0');
  console.log('Servidor rodando na porta ' + port);
  return app;
}

if (require.main === module) {
  bootstrap().catch((error) => {
    console.error('Falha ao iniciar o servidor:', error.message);
    process.exit(1);
  });
}

module.exports = { bootstrap, createApp, connectDb, AppModule };
