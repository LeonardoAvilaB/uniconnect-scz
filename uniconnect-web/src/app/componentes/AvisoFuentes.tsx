import type { Fuente } from '../tipos'
import { Aviso } from './Aviso'

export function AvisoFuentes({ fuentes }: { fuentes: Fuente[] | undefined }) {
  const caidas = (fuentes ?? []).filter((fuente) => !fuente.disponible)
  if (caidas.length === 0) return null

  return (
    <Aviso tipo="advertencia" titulo="Resultados parciales">
      {caidas.map((fuente) => `${fuente.universidad}: ${fuente.error ?? 'no respondió'}`).join(' · ')}.
      Se muestran solo los datos de las universidades disponibles.
    </Aviso>
  )
}
