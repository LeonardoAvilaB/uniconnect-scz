import { useMemo, useState } from 'react'
import type { AcademicRecord } from '../tipos'
import { formatearNumero } from '../utilidades/formato'
import { enlace, navegar } from '../utilidades/ruta'
import { InsigniaEstado, InsigniaUniversidad } from './Insignias'

type Columna = 'codRegistro' | 'nombreCompleto' | 'carrera' | 'semestre' | 'promedio'

const COLUMNAS: { clave: Columna; titulo: string; numerica?: boolean }[] = [
  { clave: 'codRegistro', titulo: 'Código' },
  { clave: 'nombreCompleto', titulo: 'Estudiante' },
  { clave: 'carrera', titulo: 'Carrera' },
  { clave: 'semestre', titulo: 'Sem.', numerica: true },
  { clave: 'promedio', titulo: 'Promedio', numerica: true },
]

interface Props {
  estudiantes: AcademicRecord[]
}

export function TablaEstudiantes({ estudiantes }: Props) {
  const [orden, setOrden] = useState<{ columna: Columna; asc: boolean }>({
    columna: 'nombreCompleto',
    asc: true,
  })

  const ordenados = useMemo(() => {
    const copia = [...estudiantes]
    copia.sort((a, b) => {
      const va = a[orden.columna]
      const vb = b[orden.columna]
      const comparacion =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'es')
      return orden.asc ? comparacion : -comparacion
    })
    return copia
  }, [estudiantes, orden])

  function ordenarPor(columna: Columna) {
    setOrden((actual) =>
      actual.columna === columna ? { columna, asc: !actual.asc } : { columna, asc: true },
    )
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            {COLUMNAS.slice(0, 2).map((columna) => (
              <Encabezado key={columna.clave} {...columna} orden={orden} alOrdenar={ordenarPor} />
            ))}
            <th scope="col">Universidad</th>
            {COLUMNAS.slice(2).map((columna) => (
              <Encabezado key={columna.clave} {...columna} orden={orden} alOrdenar={ordenarPor} />
            ))}
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody>
          {ordenados.map((estudiante) => {
            const destino = enlace('estudiantes', estudiante.universidad, estudiante.codRegistro)
            return (
              <tr
                key={`${estudiante.universidad}-${estudiante.codRegistro}`}
                className="fila-enlace"
                onClick={() => navegar(destino)}
              >
                <td className="mono">
                  <a href={destino} onClick={(evento) => evento.stopPropagation()}>
                    {estudiante.codRegistro}
                  </a>
                </td>
                <td>
                  <div className="celda-principal">{estudiante.nombreCompleto}</div>
                  <div className="celda-secundaria">{estudiante.email}</div>
                </td>
                <td>
                  <InsigniaUniversidad universidad={estudiante.universidad} />
                </td>
                <td>{estudiante.carrera}</td>
                <td className="numero">{estudiante.semestre}</td>
                <td className="numero">
                  <span className={estudiante.promedio < 51 ? 'nota-baja' : undefined}>
                    {formatearNumero(estudiante.promedio)}
                  </span>
                </td>
                <td>
                  <InsigniaEstado estado={estudiante.estado} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

interface PropsEncabezado {
  clave: Columna
  titulo: string
  numerica?: boolean
  orden: { columna: Columna; asc: boolean }
  alOrdenar: (columna: Columna) => void
}

function Encabezado({ clave, titulo, numerica, orden, alOrdenar }: PropsEncabezado) {
  const activa = orden.columna === clave
  return (
    <th
      scope="col"
      className={numerica ? 'numero' : undefined}
      aria-sort={activa ? (orden.asc ? 'ascending' : 'descending') : 'none'}
    >
      <button type="button" className="orden" onClick={() => alOrdenar(clave)}>
        {titulo}
        <span className="flecha" aria-hidden="true">
          {activa ? (orden.asc ? '▲' : '▼') : '↕'}
        </span>
      </button>
    </th>
  )
}
