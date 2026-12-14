import type {
  EstadoSolicitud,
  InternshipApplicationData,
} from '../interfaces/internship-application.interface';

export const INTERNSHIPS_REPOSITORY = Symbol('INTERNSHIPS_REPOSITORY');

export type NewInternshipApplication = Pick<
  InternshipApplicationData,
  'matricula' | 'empresa' | 'area' | 'horas' | 'modalidad'
>;

export interface InternshipsRepository {
  findAll(): Promise<InternshipApplicationData[]>;
  findById(id: number): Promise<InternshipApplicationData | null>;
  findByMatricula(matricula: string): Promise<InternshipApplicationData[]>;
  findVigenteByMatricula(matricula: string): Promise<InternshipApplicationData | null>;
  create(data: NewInternshipApplication): Promise<InternshipApplicationData>;
  updateStatus(id: number, estado: EstadoSolicitud): Promise<InternshipApplicationData | null>;
}
