import { mensajeDeError } from '../api/cliente'
import { Aviso } from '../componentes/Aviso'
import { AvisoFuentes } from '../componentes/AvisoFuentes'
import { Cargando } from '../componentes/Cargando'
import { EncabezadoPagina } from '../componentes/EncabezadoPagina'
import { InsigniaUniversidad } from '../componentes/Insignias'
import { useSesion } from '../sesion/useSesion'
import type { EstadoUniversidad, Estadisticas } from '../tipos'
import { formatearNumero, porcentaje } from '../utilidades/formato'
import { DATOS_UNIVERSIDAD } from '../utilidades/universidades'
import { useConsulta } from '../utilidades/useConsulta'

interface DatosPanel {
  universidades: EstadoUniversidad[]
  estadisticas: Estadisticas
}

export function Panel() {
  const { api } = useSesion()
  const consulta = useConsulta<DatosPanel>('panel', async () => {
    const [universidades, estadisticas] = await Promise.all([api.universidades(), api.estadisticas()])
    return { universidades, estadisticas }
  })
  const { datos, error, cargando, recargar } = consulta

  return (
    <>
      <EncabezadoPagina
        titulo="Panel general"
        descripcion="Estado de la integración y resumen académico de las universidades conectadas."
        acciones={
          <button type="button" className="boton" onClick={recargar} disabled={cargando}>
            {cargando ? 'Actualizando…' : 'Actualizar'}
          </button>
        }
      />

      {error !== undefined && <Aviso tipo="error">{mensajeDeError(error)}</Aviso>}
      {!datos && cargando && <Cargando texto="Consultando las universidades…" />}

      {datos && (
        <>
          <AvisoFuentes fuentes={datos.estadisticas.fuentes} />
          <Indicadores estadisticas={datos.estadisticas} />

          <section className="seccion">
            <h2>Conexión con las universidades</h2>
            <div className="grilla-3">
              {datos.universidades.map((estado) => (
                <TarjetaConexion key={estado.universidad} estado={estado} />
              ))}
            </div>
          </section>

          <section className="seccion">
            <h2>Resumen por universidad</h2>
            <ResumenUniversidades estadisticas={datos.estadisticas} />
          </section>

          <section className="seccion">
            <h2>Estudiantes por carrera</h2>
            <Carreras estadisticas={datos.estadisticas} />
          </section>
        </>
      )}
    </>
  )
}

function Indicadores({ estadisticas }: { estadisticas: Estadisticas }) {
  const { global } = estadisticas
  const tarjetas = [
    { titulo: 'Estudiantes', valor: global.total, detalle: 'registros unificados', clase: '' },
    { titulo: 'Activos', valor: global.activos, detalle: `${formatearNumero(porcentaje(global.activos, global.total))} % del total`, clase: 'kpi-activo' },
    { titulo: 'Inactivos', valor: global.inactivos, detalle: `${formatearNumero(porcentaje(global.inactivos, global.total))} % del total`, clase: 'kpi-inactivo' },
    { titulo: 'Graduados', valor: global.graduados, detalle: `${formatearNumero(porcentaje(global.graduados, global.total))} % del total`, clase: 'kpi-graduado' },
    { titulo: 'Promedio general', valor: global.promedioGeneral, detalle: 'escala de 0 a 100', clase: 'kpi-promedio' },
  ]

  return (
    <div className="grilla-kpi">
      {tarjetas.map((tarjeta) => (
        <article key={tarjeta.titulo} className={`kpi ${tarjeta.clase}`}>
          <span className="kpi-titulo">{tarjeta.titulo}</span>
          <strong className="kpi-valor">{formatearNumero(tarjeta.valor)}</strong>
          <span className="kpi-detalle">{tarjeta.detalle}</span>
        </article>
      ))}
    </div>
  )
}

function TarjetaConexion({ estado }: { estado: EstadoUniversidad }) {
  const datos = DATOS_UNIVERSIDAD[estado.universidad]
  return (
    <article className={`tarjeta conexion ${estado.disponible ? 'en-linea' : 'fuera-de-linea'}`}>
      <div className="conexion-cabecera">
        <InsigniaUniversidad universidad={estado.universidad} />
        <span className="conexion-estado">
          <span className="punto" aria-hidden="true" />
          {estado.disponible ? 'En línea' : 'Sin conexión'}
        </span>
      </div>
      <p className="conexion-tecnologia">
        Universidad {datos.letra} · {datos.tecnologia}
      </p>
      <p className="conexion-detalle">
        {estado.disponible
          ? `Respondió en ${estado.tiempoRespuestaMs ?? 0} ms`
          : (estado.error ?? 'No respondió')}
      </p>
    </article>
  )
}

function ResumenUniversidades({ estadisticas }: { estadisticas: Estadisticas }) {
  if (estadisticas.porUniversidad.length === 0) {
    return <p className="vacio">No hay datos de ninguna universidad.</p>
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th scope="col">Universidad</th>
            <th scope="col" className="numero">Total</th>
            <th scope="col" className="numero">Activos</th>
            <th scope="col" className="numero">Inactivos</th>
            <th scope="col" className="numero">Graduados</th>
            <th scope="col" className="columna-barra">Distribución</th>
            <th scope="col" className="numero">Promedio</th>
          </tr>
        </thead>
        <tbody>
          {estadisticas.porUniversidad.map((fila) => (
            <tr key={fila.universidad}>
              <td>
                <InsigniaUniversidad universidad={fila.universidad} />
              </td>
              <td className="numero">{fila.total}</td>
              <td className="numero">{fila.activos}</td>
              <td className="numero">{fila.inactivos}</td>
              <td className="numero">{fila.graduados}</td>
              <td className="columna-barra">
                <div
                  className="barra-apilada"
                  role="img"
                  aria-label={`${fila.activos} activos, ${fila.inactivos} inactivos, ${fila.graduados} graduados`}
                >
                  <span className="seg-activo" style={{ width: `${porcentaje(fila.activos, fila.total)}%` }} />
                  <span className="seg-inactivo" style={{ width: `${porcentaje(fila.inactivos, fila.total)}%` }} />
                  <span className="seg-graduado" style={{ width: `${porcentaje(fila.graduados, fila.total)}%` }} />
                </div>
              </td>
              <td className="numero">{formatearNumero(fila.promedioGeneral)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="leyenda">
        <span><i className="seg-activo" /> Activos</span>
        <span><i className="seg-inactivo" /> Inactivos</span>
        <span><i className="seg-graduado" /> Graduados</span>
      </div>
    </div>
  )
}

function Carreras({ estadisticas }: { estadisticas: Estadisticas }) {
  const totales = new Map<string, number>()
  for (const fila of estadisticas.porUniversidad) {
    for (const [carrera, cantidad] of Object.entries(fila.porCarrera ?? {})) {
      totales.set(carrera, (totales.get(carrera) ?? 0) + cantidad)
    }
  }
  const carreras = [...totales.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
  const maximo = carreras[0]?.[1] ?? 0

  if (carreras.length === 0) return <p className="vacio">No hay carreras registradas.</p>

  return (
    <div className="tarjeta">
      <ul className="barras">
        {carreras.map(([carrera, cantidad]) => (
          <li key={carrera}>
            <span className="barras-etiqueta">{carrera}</span>
            <span className="barras-pista">
              <span className="barras-relleno" style={{ width: `${porcentaje(cantidad, maximo)}%` }} />
            </span>
            <span className="barras-valor">{cantidad}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
