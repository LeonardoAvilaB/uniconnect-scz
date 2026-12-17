import { useState, type FormEvent } from 'react'
import { mensajeDeError } from '../api/cliente'
import { Aviso } from '../componentes/Aviso'
import { AvisoFuentes } from '../componentes/AvisoFuentes'
import { Cargando } from '../componentes/Cargando'
import { EncabezadoPagina } from '../componentes/EncabezadoPagina'
import { TablaEstudiantes } from '../componentes/TablaEstudiantes'
import { useSesion } from '../sesion/useSesion'
import { enlace, navegar } from '../utilidades/ruta'
import { useConsulta } from '../utilidades/useConsulta'

export function BuscarDocumento({ documento }: { documento: string | null }) {
  const { api } = useSesion()
  const [texto, setTexto] = useState(documento ?? '')
  const { datos, error, cargando } = useConsulta(documento ? `documento:${documento}` : null, () =>
    api.porDocumento(documento ?? ''),
  )

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const limpio = texto.trim()
    if (limpio) navegar(enlace('documento', limpio))
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Buscar por documento"
        descripcion="Busca un documento de identidad en las tres universidades al mismo tiempo."
      />

      <form className="barra-filtros" onSubmit={buscar}>
        <label className="campo campo-busqueda">
          <span className="solo-lector">Documento de identidad</span>
          <input
            type="search"
            inputMode="numeric"
            placeholder="Número de documento"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            autoFocus
          />
        </label>
        <button type="submit" className="boton boton-primario" disabled={!texto.trim()}>
          Buscar
        </button>
      </form>

      {!documento && (
        <p className="vacio">Ingrese un número de documento para ver en qué universidades está registrado.</p>
      )}
      {cargando && <Cargando texto="Buscando en las universidades…" />}
      {error !== undefined && <Aviso tipo="error">{mensajeDeError(error)}</Aviso>}

      {datos && !cargando && (
        <>
          <AvisoFuentes fuentes={datos.fuentes} />
          <p className="resumen-resultados">
            {datos.total === 0
              ? `No se encontraron registros con el documento ${datos.documento}.`
              : `${datos.total} ${datos.total === 1 ? 'registro' : 'registros'} con el documento ${datos.documento}`}
          </p>
          {datos.total > 0 && <TablaEstudiantes estudiantes={datos.datos} />}
        </>
      )}
    </>
  )
}
