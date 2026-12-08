import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import type { StudentsRepository } from './repositories/student.repository.interface';

@Injectable()
export class StudentsService {
  constructor(
    @Inject(STUDENTS_REPOSITORY)
    private readonly repository: StudentsRepository,
  ) {}

  FindAll() {
    return this.repository.findAll();
  }

  async FindById(id: number) {
    const student = await this.repository.findById(id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  FindByDocument(documento: string) {
    return this.repository.findByDocument(documento);
  }

  FindActive() {
    return this.repository.findActive();
  }

  async ValidateEnrollment(matricula: string) {
    const student = await this.repository.findByEnrollment(matricula);
    if (!student) {
      throw new NotFoundException('Matrícula no encontrada');
    }
    return {
      matricula: student.matricula,
      estado: student.estado,
      valido: student.estado === 'ACTIVO',
    };
  }

  findBySemester(semestre: number) {
    if (semestre < 1 || semestre > 10) {
      throw new BadRequestException('El semestre debe estar entre 1 y 10');
    }
    return this.repository.findBySemester(semestre);
  }

  async findByCareer(carrera: string) {
    const texto = carrera.trim();
    if (texto.length < 3) {
      throw new BadRequestException(
        'La carrera debe tener al menos 3 caracteres',
      );
    }

    const resultado = await this.repository.findByCareer(texto);
    if (resultado.length === 0) {
      throw new NotFoundException(
        `No se encontraron estudiantes en la carrera "${texto}"`,
      );
    }
    return resultado;
  }

  findGraduated() {
    return this.repository.findGraduated();
  }

  findByMinAverage(promedio: number) {
    if (promedio < 0 || promedio > 10) {
      throw new BadRequestException('El promedio debe estar entre 0 y 10');
    }
    return this.repository.findByMinAverage(promedio);
  }

  getStatistics() {
    return this.repository.getStatistics();
  }
}
