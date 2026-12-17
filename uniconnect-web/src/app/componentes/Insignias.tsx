import type { EstadoAcademico, Universidad } from '../tipos'
import { NOMBRE_ESTADO } from '../utilidades/universidades'

export function InsigniaUniversidad({ universidad }: { universidad: Universidad }) {
  return <span className={`insignia uni uni-${universidad.toLowerCase()}`}>{universidad}</span>
}

export function InsigniaEstado({ estado }: { estado: EstadoAcademico }) {
  return (
    <span className={`insignia estado estado-${estado.toLowerCase()}`}>
      <span className="punto" aria-hidden="true" />
      {NOMBRE_ESTADO[estado]}
    </span>
  )
}
