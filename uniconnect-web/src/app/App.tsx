import { useState } from 'react'
import './estilos.css'
import { Marco } from './componentes/Marco'
import { BuscarDocumento } from './paginas/BuscarDocumento'
import { DetalleEstudiante } from './paginas/DetalleEstudiante'
import { Estudiantes } from './paginas/Estudiantes'
import { Login } from './paginas/Login'
import { Panel } from './paginas/Panel'
import { ProveedorSesion } from './sesion/ProveedorSesion'
import { useSesion } from './sesion/useSesion'
import type { Plataforma } from './tipos'
import { FILTROS_INICIALES, type FiltrosEstudiantes } from './utilidades/filtros'
import { useRuta } from './utilidades/useRuta'

interface Props {
  apiUrl: string
  plataforma?: Plataforma
}

export default function App({ apiUrl, plataforma = 'web' }: Props) {
  return (
    <ProveedorSesion apiUrl={apiUrl}>
      <Contenido plataforma={plataforma} />
    </ProveedorSesion>
  )
}

function Contenido({ plataforma }: { plataforma: Plataforma }) {
  const { sesion } = useSesion()
  const ruta = useRuta()
  const [filtros, setFiltros] = useState<FiltrosEstudiantes>(FILTROS_INICIALES)

  if (!sesion) return <Login plataforma={plataforma} />

  return (
    <Marco ruta={ruta} plataforma={plataforma}>
      {ruta.pagina === 'panel' && <Panel />}
      {ruta.pagina === 'estudiantes' && <Estudiantes filtros={filtros} alCambiar={setFiltros} />}
      {ruta.pagina === 'detalle' && (
        <DetalleEstudiante
          key={`${ruta.universidad}/${ruta.codigo}`}
          universidad={ruta.universidad}
          codigo={ruta.codigo}
        />
      )}
      {ruta.pagina === 'documento' && (
        <BuscarDocumento key={ruta.documento ?? ''} documento={ruta.documento} />
      )}
    </Marco>
  )
}
