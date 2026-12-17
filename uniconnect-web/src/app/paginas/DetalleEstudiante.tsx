import { ApiError, mensajeDeError } from '../api/cliente'
import { Aviso } from '../componentes/Aviso'
import { Cargando } from '../componentes/Cargando'
import { InsigniaEstado, InsigniaUniversidad } from '../componentes/Insignias'
import { useSesion } from '../sesion/useSesion'
import type { AcademicRecord, ValidacionUnificada } from '../tipos'
import { formatearFecha, formatearNumero } from '../utilidades/formato'
import { DATOS_UNIVERSIDAD, NOMBRE_ESTADO } from '../utilidades/universidades'
import { useConsulta } from '../utilidades/useConsulta'

interface Props {
  universidad: string
  codigo: string
}

interface Datos {
  estudiante: AcademicRecord
  validacion: ValidacionUnificada
}

export function DetalleEstudiante({ universidad, codigo }: Props) {
  const { api } = useSesion()
  const { datos, error, cargando } = useConsulta<Datos>(`detalle:${universidad}:${codigo}`, async () => {
    const [estudiante, validacion] = await Promise.all([
      api.porCodigo(universidad, codigo),
      api.validacion(universidad, codigo),
    ])
    return { estudiante, validacion }
  })

  return (
    <>
      <a href="#/estudiantes" className="volver">
        ← Volver a estudiantes
      </a>

      {cargando && !datos && <Cargando texto="Consultando el registro…" />}

      {error !== undefined && (
        <Aviso tipo="error" titulo={error instanceof ApiError && error.status === 404 ? 'Registro no encontrado' : undefined}>
          {mensajeDeError(error)}
        </Aviso>
      )}

      {datos && <Ficha estudiante={datos.estudiante} validacion={datos.validacion} />}
    </>
  )
}

function Ficha({ estudiante, validacion }: Datos) {
  const tecnologia = DATOS_UNIVERSIDAD[estudiante.universidad]
  const campos = [
    { etiqueta: 'Código de registro', valor: estudiante.codRegistro, mono: true },
    { etiqueta: 'Documento', valor: estudiante.documento, mono: true },
    { etiqueta: 'Correo electrónico', valor: estudiante.email },
    { etiqueta: 'Carrera', valor: estudiante.carrera },
    { etiqueta: 'Semestre', valor: String(estudiante.semestre) },
    {
      etiqueta: 'Año académico',
      valor: estudiante.anioAcademico ? `${estudiante.anioAcademico}.º año` : 'Sin registro',
    },
    { etiqueta: 'Fecha de ingreso', valor: formatearFecha(estudiante.fechaIngreso) },
  ]

  return (
    <div className="detalle">
      <header className="detalle-cabecera">
        <span className="avatar avatar-grande" aria-hidden="true">
          {estudiante.nombreCompleto.charAt(0)}
        </span>
        <div>
          <h1>{estudiante.nombreCompleto}</h1>
          <div className="detalle-insignias">
            <InsigniaUniversidad universidad={estudiante.universidad} />
            <InsigniaEstado estado={estudiante.estado} />
            <span className="texto-suave">
              Universidad {tecnologia.letra} · {tecnologia.tecnologia}
            </span>
          </div>
        </div>
      </header>

      <div className="detalle-grilla">
        <section className="tarjeta">
          <h2>Datos académicos</h2>
          <dl className="datos">
            {campos.map((campo) => (
              <div key={campo.etiqueta}>
                <dt>{campo.etiqueta}</dt>
                <dd className={campo.mono ? 'mono' : undefined}>{campo.valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="detalle-columna">
          <section className="tarjeta">
            <h2>Promedio</h2>
            <div className="promedio">
              <strong>{formatearNumero(estudiante.promedio)}</strong>
              <span>/ 100</span>
            </div>
            <div className="medidor" role="img" aria-label={`Promedio ${estudiante.promedio} de 100`}>
              <span style={{ width: `${Math.min(Math.max(estudiante.promedio, 0), 100)}%` }} />
            </div>
          </section>

          <section className={`tarjeta validacion ${validacion.valido ? 'valida' : 'no-valida'}`}>
            <h2>Validación de inscripción</h2>
            <div className="validacion-resultado">
              <span className="validacion-icono" aria-hidden="true">
                {validacion.valido ? '✓' : '✕'}
              </span>
              <div>
                <strong>{validacion.valido ? 'Inscripción válida' : 'Inscripción no válida'}</strong>
                <p>
                  {validacion.valido
                    ? 'El estudiante se encuentra activo en su universidad.'
                    : `El estudiante figura como ${NOMBRE_ESTADO[validacion.estado].toLowerCase()} en ${validacion.universidad}.`}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
