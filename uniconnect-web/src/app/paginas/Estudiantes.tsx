import { useMemo } from 'react'
import { mensajeDeError } from '../api/cliente'
import { Aviso } from '../componentes/Aviso'
import { AvisoFuentes } from '../componentes/AvisoFuentes'
import { Cargando } from '../componentes/Cargando'
import { EncabezadoPagina } from '../componentes/EncabezadoPagina'
import { TablaEstudiantes } from '../componentes/TablaEstudiantes'
import { useSesion } from '../sesion/useSesion'
import { ESTADOS, UNIVERSIDADES, type AcademicRecord, type Fuente } from '../tipos'
import type { FiltrosEstudiantes } from '../utilidades/filtros'
import { normalizar } from '../utilidades/formato'
import { NOMBRE_ESTADO } from '../utilidades/universidades'
import { useConsulta } from '../utilidades/useConsulta'

interface Props {
  filtros: FiltrosEstudiantes
  alCambiar: (filtros: FiltrosEstudiantes) => void
}

interface Resultado {
  datos: AcademicRecord[]
  fuentes?: Fuente[]
}

export function Estudiantes({ filtros, alCambiar }: Props) {
  const { api } = useSesion()
  const { datos, error, cargando, recargar } = useConsulta<Resultado>(
    `estudiantes:${filtros.universidad}`,
    async () => {
      if (filtros.universidad === 'TODAS') {
        const respuesta = await api.estudiantes()
        return { datos: respuesta.datos, fuentes: respuesta.fuentes }
      }
      const respuesta = await api.estudiantesDe(filtros.universidad)
      return { datos: respuesta.datos }
    },
  )

  const filtrados = useMemo(() => {
    const busqueda = normalizar(filtros.texto.trim())
    return (datos?.datos ?? []).filter((estudiante) => {
      if (filtros.estado !== 'TODOS' && estudiante.estado !== filtros.estado) return false
      if (!busqueda) return true
      return [estudiante.nombreCompleto, estudiante.codRegistro, estudiante.carrera, estudiante.documento, estudiante.email]
        .some((valor) => normalizar(valor).includes(busqueda))
    })
  }, [datos, filtros.texto, filtros.estado])

  const total = datos?.datos.length ?? 0

  return (
    <>
      <EncabezadoPagina
        titulo="Estudiantes"
        descripcion="Registros académicos transformados al contrato AcademicRecord por cada adaptador."
        acciones={
          <button type="button" className="boton" onClick={recargar} disabled={cargando}>
            {cargando ? 'Actualizando…' : 'Actualizar'}
          </button>
        }
      />

      <div className="barra-filtros">
        <div className="segmentado" role="group" aria-label="Universidad">
          {(['TODAS', ...UNIVERSIDADES] as const).map((opcion) => (
            <button
              key={opcion}
              type="button"
              className={filtros.universidad === opcion ? 'activo' : undefined}
              aria-pressed={filtros.universidad === opcion}
              onClick={() => alCambiar({ ...filtros, universidad: opcion })}
            >
              {opcion === 'TODAS' ? 'Todas' : opcion}
            </button>
          ))}
        </div>

        <label className="campo campo-busqueda">
          <span className="solo-lector">Buscar</span>
          <input
            type="search"
            placeholder="Buscar por nombre, código, carrera o documento"
            value={filtros.texto}
            onChange={(evento) => alCambiar({ ...filtros, texto: evento.target.value })}
          />
        </label>

        <label className="campo campo-select">
          <span className="solo-lector">Estado</span>
          <select
            value={filtros.estado}
            onChange={(evento) => alCambiar({ ...filtros, estado: evento.target.value as FiltrosEstudiantes['estado'] })}
          >
            <option value="TODOS">Todos los estados</option>
            {ESTADOS.map((estado) => (
              <option key={estado} value={estado}>
                {NOMBRE_ESTADO[estado]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error !== undefined && <Aviso tipo="error">{mensajeDeError(error)}</Aviso>}
      <AvisoFuentes fuentes={datos?.fuentes} />

      {!datos && cargando && <Cargando texto="Consultando estudiantes…" />}

      {datos && (
        <>
          <p className="resumen-resultados">
            {filtrados.length === total
              ? `${total} registros`
              : `${filtrados.length} de ${total} registros`}
            {filtros.universidad === 'TODAS' ? ' de todas las universidades' : ` de ${filtros.universidad}`}
          </p>
          {filtrados.length > 0 ? (
            <TablaEstudiantes estudiantes={filtrados} />
          ) : (
            <p className="vacio">Ningún estudiante coincide con los filtros.</p>
          )}
        </>
      )}
    </>
  )
}
