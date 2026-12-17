export const UNIVERSIDADES = ['UDI', 'UPDS', 'UPSA'] as const;

export type Universidad = (typeof UNIVERSIDADES)[number];

export type EstadoAcademico = 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

export interface AcademicRecord {
  codRegistro: string;
  universidad: Universidad;
  nombreCompleto: string;
  carrera: string;
  semestre: number;
  anioAcademico: number | null;
  promedio: number;
  documento: string;
  email: string;
  estado: EstadoAcademico;
  fechaIngreso: string | null;
}

export interface ValidacionUnificada {
  codRegistro: string;
  universidad: Universidad;
  estado: EstadoAcademico;
  valido: boolean;
}

export interface EstadisticaUniversidad {
  universidad: Universidad;
  total: number;
  activos: number;
  inactivos: number;
  graduados: number;
  promedioGeneral: number;
  porCarrera: Record<string, number>;
}

export function calcularAnioAcademico(semestre: number): number | null {
  return Number.isInteger(semestre) && semestre > 0 ? Math.ceil(semestre / 2) : null;
}
