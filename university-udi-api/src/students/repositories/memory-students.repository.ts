import { Injectable } from '@nestjs/common';

import { STUDENTS } from '../data/student.data';
import type { Student } from '../interfaces/student.interface';
import type {
  AcademicStatistics,
  StudentChanges,
  StudentData,
  StudentsRepository,
} from './student.repository.interface';

const normalizar = (valor: string) =>
  valor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

@Injectable()
export class MemoryStudentRepository implements StudentsRepository {
  private readonly students: Student[] = STUDENTS;

  async findAll() {
    return this.students;
  }

  async findById(id: number) {
    return this.students.find((student) => student.id === id) ?? null;
  }

  async findByDocument(documento: string) {
    return this.students.filter((student) => student.documento === documento);
  }

  async findByEnrollment(matricula: string) {
    return (
      this.students.find((student) => student.matricula === matricula) ?? null
    );
  }

  async findByEmail(email: string) {
    return this.students.find((student) => student.email === email) ?? null;
  }

  async findActive() {
    return this.students.filter((student) => student.estado === 'ACTIVO');
  }

  async findByStatus(estado: Student['estado']) {
    return this.students.filter((student) => student.estado === estado);
  }

  async findBySemester(semestre: number) {
    return this.students.filter((student) => student.semestre === semestre);
  }

  async findByCareer(carrera: string) {
    return this.students.filter((student) =>
      normalizar(student.carrera).includes(normalizar(carrera)),
    );
  }

  async findGraduated() {
    return this.students.filter((student) => student.estado === 'GRADUADO');
  }

  async findByMinAverage(promedio: number) {
    return this.students.filter((student) => student.promedio >= promedio);
  }

  async getStatistics(): Promise<AcademicStatistics> {
    const total = this.students.length;
    const promedioGeneral =
      total === 0
        ? 0
        : this.students.reduce((suma, s) => suma + s.promedio, 0) / total;

    const porCarrera: Record<string, number> = {};
    for (const s of this.students) {
      porCarrera[s.carrera] = (porCarrera[s.carrera] ?? 0) + 1;
    }

    return {
      totalEstudiantes: total,
      activos: this.students.filter((s) => s.estado === 'ACTIVO').length,
      inactivos: this.students.filter((s) => s.estado === 'INACTIVO').length,
      graduados: this.students.filter((s) => s.estado === 'GRADUADO').length,
      promedioGeneral: Number(promedioGeneral.toFixed(2)),
      estudiantesPorCarrera: porCarrera,
    };
  }

  async create(data: StudentData) {
    const id = this.students.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const student: Student = { id, ...data };
    this.students.push(student);
    return student;
  }

  async update(id: number, changes: StudentChanges) {
    const student = this.students.find((s) => s.id === id);
    if (!student) {
      return null;
    }
    Object.assign(student, changes);
    return student;
  }
}
