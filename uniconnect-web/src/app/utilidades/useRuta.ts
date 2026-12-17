import { useSyncExternalStore } from 'react'
import { interpretarRuta, type Ruta } from './ruta'

function suscribir(aviso: () => void) {
  window.addEventListener('hashchange', aviso)
  return () => window.removeEventListener('hashchange', aviso)
}

function hashActual() {
  return window.location.hash
}

export function useRuta(): Ruta {
  const hash = useSyncExternalStore(suscribir, hashActual)
  return interpretarRuta(hash)
}
