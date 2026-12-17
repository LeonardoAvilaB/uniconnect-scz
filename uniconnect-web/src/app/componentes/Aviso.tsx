import type { ReactNode } from 'react'

interface Props {
  tipo?: 'error' | 'advertencia' | 'info'
  titulo?: string
  children: ReactNode
  accion?: ReactNode
}

export function Aviso({ tipo = 'info', titulo, children, accion }: Props) {
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <div className="aviso-texto">
        {titulo && <strong>{titulo}</strong>}
        <span>{children}</span>
      </div>
      {accion}
    </div>
  )
}
