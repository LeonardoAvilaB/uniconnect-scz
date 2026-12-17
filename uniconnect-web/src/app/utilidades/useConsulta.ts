import { useCallback, useEffect, useRef, useState } from 'react'

interface Resultado<T> {
  clave: string
  version: number
  datos?: T
  error?: unknown
}

export interface EstadoConsulta<T> {
  datos: T | undefined
  error: unknown
  cargando: boolean
  recargar: () => void
}

export function useConsulta<T>(clave: string | null, cargar: () => Promise<T>): EstadoConsulta<T> {
  const [version, setVersion] = useState(0)
  const [resultado, setResultado] = useState<Resultado<T> | null>(null)
  const cargarActual = useRef(cargar)

  useEffect(() => {
    cargarActual.current = cargar
  })

  useEffect(() => {
    if (clave === null) return
    let vigente = true
    cargarActual.current().then(
      (datos) => {
        if (vigente) setResultado({ clave, version, datos })
      },
      (error: unknown) => {
        if (vigente) setResultado({ clave, version, error })
      },
    )
    return () => {
      vigente = false
    }
  }, [clave, version])

  const recargar = useCallback(() => setVersion((actual) => actual + 1), [])

  const mismaClave = clave !== null && resultado?.clave === clave
  const vigente = mismaClave && resultado?.version === version

  return {
    datos: mismaClave ? resultado?.datos : undefined,
    error: vigente ? resultado?.error : undefined,
    cargando: clave !== null && !vigente,
    recargar,
  }
}
