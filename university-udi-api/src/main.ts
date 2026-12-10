import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, //Elimina automaticamente las propiedades que no están en el DTO
      forbidNonWhitelisted: true, //No solo ignora sino que rechaza la peticion y devuelve un error 400
      transform: true, //Convierte los datos planos(JSON) en una instancia real de la clase DTO y transforma los tipos de datos según lo definido en el DTO
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('University UDI API')
    .setDescription('Servicio académico de la Universidad UDI para UniConnect SCZ')
    .setVersion('1.0')
    .addTag('students')
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'api-key')
    .addSecurityRequirements('api-key')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3001);

  console.log('Universidad UDI API iniciada');
  console.log(await app.getUrl());
  console.log(`Swagger: ${await app.getUrl()}/docs`);
}
void bootstrap();
