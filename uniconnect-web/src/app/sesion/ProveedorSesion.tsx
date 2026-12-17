import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { crearCliente } from '../api/cliente'
import type { Sesion } from '../tipos'
import { ContextoSesion, type ValorSesion } from './contexto'

const CLAVE = 'uniconnect.sesion'
const SESION_EXPIRADA = 'Su sesión expiró. Ingrese nuevamente.'

function leerSesion(): Sesion | null {
  try {
    const guardada = sessionStorage.getItem(CLAVE)
    if (!guardada) return null
    const sesion = JSON.parse(guardada) as Sesion
    return sesion.expiraEn > Date.now() ? sesion : null
  } catch {
    return null
  }
}

function guardarSesion(sesion: Sesion | null) {
  try {
    if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
    else sessionStorage.removeItem(CLAVE)
  } catch {
    return
  }
}

interface Props {
  apiUrl: string
  children: ReactNode
}

export function ProveedorSesion({ apiUrl, children }: Props) {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion)
  const [aviso, setAviso] = useState<string | null>(null)
  const cerrar = useCallback((motivo?: string) => {
    guardarSesion(null)
    setSesion(null)
    setAviso(motivo ?? null)
  }, [])

  const api = useMemo(
    () =>
      crearCliente({
        apiUrl,
        obtenerToken: () => leerSesion()?.token ?? null,
        alNoAutorizado: () => cerrar(SESION_EXPIRADA),
      }),
    [apiUrl, cerrar],
  )

  const iniciar = useCallback(
    async (email: string, password: string) => {
      const respuesta = await api.login(email, password)
      const nueva: Sesion = {
        token: respuesta.accessToken,
        usuario: respuesta.usuario,
        expiraEn: Date.now() + respuesta.expiresIn * 1000,
      }
      guardarSesion(nueva)
      setAviso(null)
      setSesion(nueva)
    },
    [api],
  )

  useEffect(() => {
    if (!sesion) return
    const id = window.setTimeout(
      () => cerrar(SESION_EXPIRADA),
      Math.max(sesion.expiraEn - Date.now(), 0),
    )
    return () => window.clearTimeout(id)
  }, [sesion, cerrar])

  const valor = useMemo<ValorSesion>(
    () => ({ sesion, api, aviso, iniciar, cerrar }),
    [sesion, api, aviso, iniciar, cerrar],
  )

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}
