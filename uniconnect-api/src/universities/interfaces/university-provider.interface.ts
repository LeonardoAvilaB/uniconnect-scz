import type {
  EstadisticaUniversidad,
  AcademicRecord,
  Universidad,
  ValidacionUnificada,
} from './academic-record.interface';

export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

export interface UniversityProvider {
  readonly universidad: Universidad;
  listarEstudiantes(): Promise<AcademicRecord[]>;
  buscarPorCodigo(codigo: string): Promise<AcademicRecord | null>;
  buscarPorDocumento(documento: string): Promise<AcademicRecord[]>;
  validarInscripcion(codigo: string): Promise<ValidacionUnificada | null>;
  obtenerEstadisticas(): Promise<EstadisticaUniversidad>;
}
