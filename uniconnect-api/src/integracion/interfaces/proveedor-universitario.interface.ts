import type {
  EstadisticaUniversidad,
  EstudianteUnificado,
  Universidad,
  ValidacionUnificada,
} from './estudiante-unificado.interface';

export const PROVEEDORES_UNIVERSITARIOS = Symbol('PROVEEDORES_UNIVERSITARIOS');

export interface ProveedorUniversitario {
  readonly universidad: Universidad;
  listarEstudiantes(): Promise<EstudianteUnificado[]>;
  buscarPorCodigo(codigo: string): Promise<EstudianteUnificado | null>;
  buscarPorDocumento(documento: string): Promise<EstudianteUnificado[]>;
  validarInscripcion(codigo: string): Promise<ValidacionUnificada | null>;
  obtenerEstadisticas(): Promise<EstadisticaUniversidad>;
}
