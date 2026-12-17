export const UNIVERSIDADES = ['UDI', 'UPDS', 'UPSA'] as const

export type Universidad = (typeof UNIVERSIDADES)[number]

export type EstadoAcademico = 'ACTIVO' | 'INACTIVO' | 'GRADUADO'

export const ESTADOS: readonly EstadoAcademico[] = ['ACTIVO', 'INACTIVO', 'GRADUADO']

export interface AcademicRecord {
  codRegistro: string
  universidad: Universidad
  nombreCompleto: string
  carrera: string
  semestre: number
  anioAcademico: number | null
  promedio: number
  documento: string
  email: string
  estado: EstadoAcademico
  fechaIngreso: string | null
}

export interface ValidacionUnificada {
  codRegistro: string
  universidad: Universidad
  estado: EstadoAcademico
  valido: boolean
}

export interface Fuente {
  universidad: Universidad
  disponible: boolean
  error?: string
}

export interface ListadoUnificado {
  total: number
  fuentes: Fuente[]
  datos: AcademicRecord[]
}

export interface ListadoUniversidad {
  universidad: Universidad
  total: number
  datos: AcademicRecord[]
}

export interface BusquedaDocumento {
  documento: string
  total: number
  fuentes: Fuente[]
  datos: AcademicRecord[]
}

export interface EstadisticaUniversidad {
  universidad: Universidad
  total: number
  activos: number
  inactivos: number
  graduados: number
  promedioGeneral: number
  porCarrera: Record<string, number>
}

export interface Estadisticas {
  global: {
    total: number
    activos: number
    inactivos: number
    graduados: number
    promedioGeneral: number
  }
  fuentes: Fuente[]
  porUniversidad: EstadisticaUniversidad[]
}

export interface EstadoUniversidad {
  universidad: Universidad
  disponible: boolean
  tiempoRespuestaMs?: number
  error?: string
}

export type Rol = 'ADMIN' | 'CONSULTA'

export interface UsuarioSesion {
  id: string
  nombre: string
  email: string
  rol: Rol
}

export interface RespuestaLogin {
  accessToken: string
  tokenType: string
  expiresIn: number
  usuario: UsuarioSesion
}

export interface Sesion {
  token: string
  usuario: UsuarioSesion
  expiraEn: number
}

export type Plataforma = 'web' | 'escritorio'
