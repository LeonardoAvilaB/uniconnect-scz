import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';

import { AppModule } from './app.module';
import { STUDENTS } from './students/data/student.data';
import { StudentEntity } from './students/entities/student.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const repository = app.get(DataSource).getRepository(StudentEntity);

  const estudiantes = STUDENTS.map(({ id: _id, ...datos }) => datos);
  await repository.upsert(estudiantes, ['matricula']);

  const total = await repository.count();
  console.log(
    `Se registraron o actualizaron ${estudiantes.length} estudiantes. Total en la tabla students: ${total}.`,
  );

  await app.close();
}

void seed();
