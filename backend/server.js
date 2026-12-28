require('dotenv').config();
require('reflect-metadata');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('./src/app.module');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log('Servidor rodando na porta ' + port);
}

if (require.main === module) {
  bootstrap();
}

module.exports = { bootstrap, AppModule };
