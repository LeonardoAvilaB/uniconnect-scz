import { useState, type FormEvent } from 'react'
import { mensajeDeError } from '../api/cliente'
import { Aviso } from '../componentes/Aviso'
import { Logo } from '../componentes/Logo'
import { useSesion } from '../sesion/useSesion'
import { UNIVERSIDADES, type Plataforma } from '../tipos'
import { DATOS_UNIVERSIDAD } from '../utilidades/universidades'

export function Login({ plataforma }: { plataforma: Plataforma }) {
  const { iniciar, aviso } = useSesion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await iniciar(email.trim(), password)
    } catch (excepcion) {
      setError(mensajeDeError(excepcion))
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla-login">
      <section className="login-presentacion">
        <div className="marca marca-grande">
          <Logo tamano={48} />
          <div>
            <strong>UniConnect SCZ</strong>
            <span>{plataforma === 'escritorio' ? 'Aplicación de escritorio' : 'Portal académico'}</span>
          </div>
        </div>
        <h2>Información académica de tres universidades en un solo lugar</h2>
        <p>
          Consulte estudiantes, valide inscripciones y revise estadísticas de las universidades
          integradas al centralizador.
        </p>
        <ul className="login-universidades">
          {UNIVERSIDADES.map((universidad) => (
            <li key={universidad}>
              <span className={`insignia uni uni-${universidad.toLowerCase()}`}>{universidad}</span>
              <span>{DATOS_UNIVERSIDAD[universidad].tecnologia}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="login-formulario">
        <form onSubmit={enviar} noValidate={false}>
          <h1>Iniciar sesión</h1>
          <p className="texto-suave">Ingrese con su cuenta de UniConnect.</p>

          {aviso && !error && <Aviso tipo="info">{aviso}</Aviso>}
          {error && <Aviso tipo="error">{error}</Aviso>}

          <label className="campo">
            <span>Correo electrónico</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="usuario@uniconnect.bo"
              autoFocus
            />
          </label>

          <label className="campo">
            <span>Contraseña</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
            />
          </label>

          <button type="submit" className="boton boton-primario boton-ancho" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </section>
    </div>
  )
}
