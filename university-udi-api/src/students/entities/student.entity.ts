import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Student } from '../interfaces/student.interface';

const decimalANumero = {
  to: (valor: number) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};

@Entity({ name: 'students' })
export class StudentEntity implements Student {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  nombres!: string;

  @Column({ type: 'varchar', length: 100 })
  apellidos!: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  matricula!: string;

  @Column({ type: 'varchar', length: 100 })
  carrera!: string;

  @Column({ type: 'int' })
  semestre!: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, transformer: decimalANumero })
  promedio!: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  documento!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 10, default: 'ACTIVO' })
  estado!: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
