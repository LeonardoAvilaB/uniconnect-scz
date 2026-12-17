import type { EstadoAcademico, Universidad } from '../tipos'

export const DATOS_UNIVERSIDAD: Record<Universidad, { tecnologia: string; letra: string }> = {
  UDI: { tecnologia: 'NestJS · PostgreSQL', letra: 'A' },
  UPDS: { tecnologia: 'ASP.NET Core · SQL Server', letra: 'B' },
  UPSA: { tecnologia: 'Laravel · MySQL', letra: 'C' },
}

export const NOMBRE_ESTADO: Record<EstadoAcademico, string> = {
  ACTIVO: 'Activo',
  INACTIVO: 'Inactivo',
  GRADUADO: 'Graduado',
}
