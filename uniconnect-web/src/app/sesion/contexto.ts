import { createContext } from 'react'
import type { ClienteApi } from '../api/cliente'
import type { Sesion } from '../tipos'

export interface ValorSesion {
  sesion: Sesion | null
  api: ClienteApi
  aviso: string | null
  iniciar: (email: string, password: string) => Promise<void>
  cerrar: (motivo?: string) => void
}

export const ContextoSesion = createContext<ValorSesion | null>(null)
