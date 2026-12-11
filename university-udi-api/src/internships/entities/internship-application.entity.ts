import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { InternshipApplicationData } from '../interfaces/internship-application.interface';

@Entity({ name: 'internship_applications' })
export class InternshipApplication implements InternshipApplicationData {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 20 })
  matricula!: string;

  @Column({ type: 'varchar', length: 150 })
  empresa!: string;

  @Column({ type: 'varchar', length: 100 })
  area!: string;

  @Column({ type: 'int' })
  horas!: number;

  @Column({ type: 'varchar', length: 10 })
  modalidad!: 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';

  @Column({ type: 'varchar', length: 10, default: 'PENDIENTE' })
  estado!: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

  @CreateDateColumn({ name: 'fecha_solicitud', type: 'timestamptz' })
  fechaSolicitud!: Date;
}
