import { Injectable, NotFoundException } from '@nestjs/common';
import type { Student } from './interfaces/student.interface';
import { STUDENTS } from './data/student.data';

@Injectable()
export class StudentsService {
  private readonly students: Student[] = STUDENTS;

  findAll(): Student[] {
    return this.students;
  }

  findById(id: number): Student {
    const student = this.students.find((item) => item.stuId === id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  findByDocument(ci: string): Student[] {
    return this.students.filter((item) => item.stuCi === ci);
  }

  findActive(): Student[] {
    return this.students.filter((item) => item.stuEstado === 'A');
  }

  validateEnrollment(codigo: string) {
    const student = this.students.find((item) => item.stuCodigo === codigo);
    if (!student) {
      throw new NotFoundException('Código de estudiante no encontrado');
    }
    return {
      stuCodigo: student.stuCodigo,
      stuEstado: student.stuEstado,
      stuValido: student.stuEstado === 'A',
    };
  }

  findBySemester(semestre: number): Student[] {
    return this.students.filter((item) => item.stuSemestre === semestre);
  }

  // Compara sin importar mayúsculas ni tildes ("sistemas" = "Sistemas")
  findByCareer(carrera: string): Student[] {
    return this.students.filter((item) =>
      item.stuCarrera.carNombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .includes(carrera.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
    );
  }

  findGraduated(): Student[] {
    return this.students.filter((item) => item.stuEstado === 'G');
  }

  findByMinAverage(promedio: number): Student[] {
    return this.students.filter((item) => item.stuPromedio >= promedio);
  }

  getStatistics() {
    const total = this.students.length;
    const promedioGeneral =
      total === 0
        ? 0
        : this.students.reduce((suma, item) => suma + item.stuPromedio, 0) / total;

    const porCarrera: Record<string, number> = {};
    for (const item of this.students) {
      const nombre = item.stuCarrera.carNombre;
      porCarrera[nombre] = (porCarrera[nombre] ?? 0) + 1;
    }

    return {
      stuTotal: total,
      stuActivos: this.students.filter((item) => item.stuEstado === 'A').length,
      stuInactivos: this.students.filter((item) => item.stuEstado === 'I').length,
      stuGraduados: this.students.filter((item) => item.stuEstado === 'G').length,
      stuPromedioGeneral: Number(promedioGeneral.toFixed(2)), // escala 0 - 100
      stuPorCarrera: porCarrera,
    };
  }
}
