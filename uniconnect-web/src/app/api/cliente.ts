import type {
  AcademicRecord,
  BusquedaDocumento,
  EstadoUniversidad,
  Estadisticas,
  ListadoUnificado,
  ListadoUniversidad,
  RespuestaLogin,
  ValidacionUnificada,
} from '../tipos'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface OpcionesCliente {
  apiUrl: string
  obtenerToken: () => string | null
  alNoAutorizado: () => void
}

const SIN_CONEXION =
  'No se pudo conectar con UniConnect. Verifique que el gateway y el centralizador estén en ejecución.'

function extraerMensaje(cuerpo: unknown, status: number): string {
  if (cuerpo && typeof cuerpo === 'object' && 'message' in cuerpo) {
    const mensaje = (cuerpo as { message: unknown }).message
    if (Array.isArray(mensaje)) return mensaje.join('. ')
    if (typeof mensaje === 'string') return mensaje
  }
  return `El servidor respondió con el código ${status}`
}

export function crearCliente({ apiUrl, obtenerToken, alNoAutorizado }: OpcionesCliente) {
  const base = apiUrl.replace(/\/+$/, '')

  async function solicitar<T>(ruta: string, init: RequestInit = {}, autenticado = true): Promise<T> {
    const headers = new Headers(init.headers)
    headers.set('Accept', 'application/json')
    if (init.body) headers.set('Content-Type', 'application/json')
    const token = obtenerToken()
    if (autenticado && token) headers.set('Authorization', `Bearer ${token}`)

    let respuesta: Response
    try {
      respuesta = await fetch(`${base}${ruta}`, { ...init, headers })
    } catch {
      throw new ApiError(0, SIN_CONEXION)
    }

    const texto = await respuesta.text()
    let cuerpo: unknown = null
    if (texto) {
      try {
        cuerpo = JSON.parse(texto)
      } catch {
        cuerpo = null
      }
    }

    if (!respuesta.ok) {
      if (respuesta.status === 401 && autenticado) alNoAutorizado()
      throw new ApiError(respuesta.status, extraerMensaje(cuerpo, respuesta.status))
    }
    return cuerpo as T
  }

  const segmento = encodeURIComponent

  return {
    login: (email: string, password: string) =>
      solicitar<RespuestaLogin>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) },
        false,
      ),
    universidades: () => solicitar<EstadoUniversidad[]>('/universidades'),
    estadisticas: () => solicitar<Estadisticas>('/estadisticas'),
    estudiantes: () => solicitar<ListadoUnificado>('/estudiantes'),
    estudiantesDe: (universidad: string) =>
      solicitar<ListadoUniversidad>(`/estudiantes/${segmento(universidad)}`),
    porDocumento: (documento: string) =>
      solicitar<BusquedaDocumento>(`/estudiantes/documento/${segmento(documento)}`),
    porCodigo: (universidad: string, codigo: string) =>
      solicitar<AcademicRecord>(`/estudiantes/${segmento(universidad)}/${segmento(codigo)}`),
    validacion: (universidad: string, codigo: string) =>
      solicitar<ValidacionUnificada>(
        `/estudiantes/${segmento(universidad)}/${segmento(codigo)}/validacion`,
      ),
  }
}

export type ClienteApi = ReturnType<typeof crearCliente>

export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message
  return 'Ocurrió un error inesperado'
}
