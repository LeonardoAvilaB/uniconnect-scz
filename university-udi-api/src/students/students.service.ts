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
    const student = this.students.find((item) => item.id === id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  findByDocument(documento: string): Student[] {
    return this.students.filter((item) => item.documento === documento);
  }

  findActive(): Student[] {
    return this.students.filter((item) => item.estado === 'ACTIVO');
  }

  validateEnrollment(matricula: string) {
    const student = this.students.find((item) => item.matricula === matricula);
    if (!student) {
      throw new NotFoundException('Matrícula no encontrada');
    }
    return {
      matricula: student.matricula,
      estado: student.estado,
      valido: student.estado === 'ACTIVO',
    };
  }

  findBySemester(semestre: number): Student[] {
    return this.students.filter((item) => item.semestre === semestre);
  }

  // Compara sin importar mayúsculas ni tildes ("sistemas" = "Sistemas")
  findByCareer(carrera: string): Student[] {
    return this.students.filter((item) =>
      item.carrera.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .includes(carrera.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
    );
  }

  findGraduated(): Student[] {
    return this.students.filter((item) => item.estado === 'GRADUADO');
  }

  findByMinAverage(promedio: number): Student[] {
    return this.students.filter((item) => item.promedio >= promedio);
  }

  getStatistics() {
    const total = this.students.length;
    const promedioGeneral =
      total === 0
        ? 0
        : this.students.reduce((suma, item) => suma + item.promedio, 0) / total;

    const porCarrera: Record<string, number> = {};
    for (const item of this.students) {
      porCarrera[item.carrera] = (porCarrera[item.carrera] ?? 0) + 1;
    }

    return {
      totalEstudiantes: total,
      activos: this.students.filter((item) => item.estado === 'ACTIVO').length,
      inactivos: this.students.filter((item) => item.estado === 'INACTIVO').length,
      graduados: this.students.filter((item) => item.estado === 'GRADUADO').length,
      promedioGeneral: Number(promedioGeneral.toFixed(2)),
      estudiantesPorCarrera: porCarrera,
    };
  }
}
