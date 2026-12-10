import type { Student } from '../interfaces/student.interface';

export const STUDENTS_REPOSITORY = Symbol('STUDENTS_REPOSITORY');

export type StudentData = Omit<Student, 'id'>;

export type StudentChanges = Partial<Omit<Student, 'id' | 'matricula'>>;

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
  findByEmail(email: string): Promise<Student | null>;
  findActive(): Promise<Student[]>;
  findByStatus(estado: Student['estado']): Promise<Student[]>;

  findBySemester(semestre: number): Promise<Student[]>;
  findByCareer(carrera: string): Promise<Student[]>;
  findGraduated(): Promise<Student[]>;
  findByMinAverage(promedio: number): Promise<Student[]>;
  getStatistics(): Promise<AcademicStatistics>;

  create(data: StudentData): Promise<Student>;
  update(id: number, changes: StudentChanges): Promise<Student | null>;
}
