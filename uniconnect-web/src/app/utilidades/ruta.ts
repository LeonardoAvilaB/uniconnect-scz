export type Ruta =
  | { pagina: 'panel' }
  | { pagina: 'estudiantes' }
  | { pagina: 'detalle'; universidad: string; codigo: string }
  | { pagina: 'documento'; documento: string | null }

function decodificar(segmento: string): string {
  try {
    return decodeURIComponent(segmento)
  } catch {
    return segmento
  }
}

export function interpretarRuta(hash: string): Ruta {
  const partes = hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(decodificar)

  if (partes[0] === 'estudiantes' && partes.length >= 3) {
    return { pagina: 'detalle', universidad: partes[1], codigo: partes[2] }
  }
  if (partes[0] === 'estudiantes') return { pagina: 'estudiantes' }
  if (partes[0] === 'documento') return { pagina: 'documento', documento: partes[1] ?? null }
  return { pagina: 'panel' }
}

export function enlace(...segmentos: string[]): string {
  return `#/${segmentos.map(encodeURIComponent).join('/')}`
}

export function navegar(destino: string) {
  window.location.hash = destino
}
