export const MODALIDADES = ['PRESENCIAL', 'REMOTA', 'HIBRIDA'] as const;

export const ESTADOS_SOLICITUD = ['PENDIENTE', 'APROBADA', 'RECHAZADA'] as const;

export type Modalidad = (typeof MODALIDADES)[number];

export type EstadoSolicitud = (typeof ESTADOS_SOLICITUD)[number];

export interface InternshipApplicationData {
  id: number;
  matricula: string;
  empresa: string;
  area: string;
  horas: number;
  modalidad: Modalidad;
  estado: EstadoSolicitud;
  fechaSolicitud: Date;
}
