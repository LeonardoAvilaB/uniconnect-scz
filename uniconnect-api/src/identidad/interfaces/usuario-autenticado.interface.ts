export const ROLES = ['ADMIN', 'CONSULTA'] as const;

export type Rol = (typeof ROLES)[number];

export interface UsuarioAutenticado {
  sub: string;
  email: string;
  rol: Rol;
}
