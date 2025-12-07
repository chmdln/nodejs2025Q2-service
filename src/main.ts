import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import * as YAML from 'yamljs';
import * as path from 'node:path';


const PORT = process.env.PORT || 4000;
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // const swaggerDocument = YAML.load('./doc/api.yaml');
  const swaggerDocument = YAML.load(path.join(__dirname, '../doc/api.yaml'));
  // SwaggerModule.setup('doc', app, swaggerDocument);

  await app.listen(PORT);
}

bootstrap();
