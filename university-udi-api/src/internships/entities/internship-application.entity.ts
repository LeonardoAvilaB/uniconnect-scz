import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  ESTADOS_SOLICITUD,
  MODALIDADES,
  type EstadoSolicitud,
  type InternshipApplicationData,
  type Modalidad,
} from '../interfaces/internship-application.interface';

@Entity({ name: 'internship_applications' })
export class InternshipApplication implements InternshipApplicationData {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'varchar', length: 20 })
  matricula!: string;

  @Column({ type: 'varchar', length: 150 })
  empresa!: string;

  @Column({ type: 'varchar', length: 100 })
  area!: string;

  @Column({ type: 'int' })
  horas!: number;

  @Column({ type: 'enum', enum: MODALIDADES })
  modalidad!: Modalidad;

  @Column({ type: 'enum', enum: ESTADOS_SOLICITUD, default: 'PENDIENTE' })
  estado!: EstadoSolicitud;

  @CreateDateColumn({ name: 'fecha_solicitud', type: 'timestamptz' })
  fechaSolicitud!: Date;
}
