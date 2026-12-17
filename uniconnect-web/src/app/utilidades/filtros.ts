import type { EstadoAcademico, Universidad } from '../tipos'

export interface FiltrosEstudiantes {
  universidad: Universidad | 'TODAS'
  texto: string
  estado: EstadoAcademico | 'TODOS'
}

export const FILTROS_INICIALES: FiltrosEstudiantes = { universidad: 'TODAS', texto: '', estado: 'TODOS' }
