import type { ReactNode } from 'react'
import { useSesion } from '../sesion/useSesion'
import type { Plataforma } from '../tipos'
import type { Ruta } from '../utilidades/ruta'
import { Logo } from './Logo'

interface Props {
  ruta: Ruta
  plataforma: Plataforma
  children: ReactNode
}

const MENU = [
  { destino: '#/', pagina: 'panel', texto: 'Panel general', icono: 'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z' },
  { destino: '#/estudiantes', pagina: 'estudiantes', texto: 'Estudiantes', icono: 'M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z' },
  { destino: '#/documento', pagina: 'documento', texto: 'Buscar por documento', icono: 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z' },
] as const

export function Marco({ ruta, plataforma, children }: Props) {
  const { sesion, cerrar } = useSesion()
  const activa = ruta.pagina === 'detalle' ? 'estudiantes' : ruta.pagina
  const usuario = sesion?.usuario

  return (
    <div className="marco">
      <aside className="lateral">
        <div className="marca">
          <Logo />
          <div>
            <strong>UniConnect SCZ</strong>
            <span>{plataforma === 'escritorio' ? 'Aplicación de escritorio' : 'Portal académico'}</span>
          </div>
        </div>
        <nav aria-label="Navegación principal">
          {MENU.map((opcion) => (
            <a
              key={opcion.pagina}
              href={opcion.destino}
              className={activa === opcion.pagina ? 'activo' : undefined}
              aria-current={activa === opcion.pagina ? 'page' : undefined}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d={opcion.icono} fill="currentColor" />
              </svg>
              {opcion.texto}
            </a>
          ))}
        </nav>
        {usuario && (
          <div className="usuario">
            <span className="avatar" aria-hidden="true">
              {usuario.nombre.charAt(0).toUpperCase()}
            </span>
            <div className="usuario-datos">
              <strong>{usuario.nombre}</strong>
              <span>
                {usuario.email} · {usuario.rol}
              </span>
            </div>
            <button type="button" className="boton-salir" onClick={() => cerrar()} title="Cerrar sesión">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M10 17l1.4-1.4L8.8 13H20v-2H8.8l2.6-2.6L10 7l-5 5zM4 5h8V3H4a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h8v-2H4z"
                  fill="currentColor"
                />
              </svg>
              <span className="solo-lector">Cerrar sesión</span>
            </button>
          </div>
        )}
      </aside>
      <main className="contenido">{children}</main>
    </div>
  )
}
