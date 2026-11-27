import 'reflect-metadata';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
async function main() {
  if (!process.env.JWT_SECRET || !process.env.DATABASE_URL)
    throw new Error('Configure JWT_SECRET e DATABASE_URL no .env.');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.enableCors();
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3000));
}
void main();
