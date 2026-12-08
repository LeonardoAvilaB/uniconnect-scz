import type { Student } from '../interfaces/student.interface';

export const STUDENTS_REPOSITORY = Symbol('STUDENTS_REPOSITORY');

export interface AcademicStatistics {
  totalEstudiantes: number;
  activos: number;
  inactivos: number;
  graduados: number;
  promedioGeneral: number;
  estudiantesPorCarrera: Record<string, number>;
}

export interface StudentsRepository {
  findAll(): Promise<Student[]>;
  findById(id: number): Promise<Student | null>;
  findByDocument(documento: string): Promise<Student[]>;
  findByEnrollment(matricula: string): Promise<Student | null>;
  findActive(): Promise<Student[]>;

  findBySemester(semestre: number): Promise<Student[]>;
  findByCareer(carrera: string): Promise<Student[]>;
  findGraduated(): Promise<Student[]>;
  findByMinAverage(promedio: number): Promise<Student[]>;
  getStatistics(): Promise<AcademicStatistics>;
}
