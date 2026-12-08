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

  const total = await repository.count();
  if (total > 0) {
    console.log(
      `La tabla students ya tiene ${total} registros. No se insertó nada.`,
    );
  } else {
    const estudiantes = STUDENTS.map(({ id: _id, ...datos }) =>
      repository.create(datos),
    );
    await repository.save(estudiantes);
    console.log(`Se insertaron ${estudiantes.length} estudiantes en la UDI.`);
  }

  await app.close();
}

void seed();
