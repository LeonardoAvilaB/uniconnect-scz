export const UNIVERSIDADES = ['UDI', 'UPDS', 'UPSA'] as const;

export type Universidad = (typeof UNIVERSIDADES)[number];

export type EstadoAcademico = 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

export interface EstudianteUnificado {
  codRegistro: string;
  universidad: Universidad;
  nombreCompleto: string;
  carrera: string;
  semestre: number;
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
