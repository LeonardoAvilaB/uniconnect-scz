import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Student } from '../interfaces/student.interface';

// PostgreSQL devuelve los DECIMAL como texto; esto los convierte a number
const decimalANumero = {
  to: (valor: number) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};

// Tabla "students" en la base de datos de la UDI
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

  // Escala 0 - 10 (ej. 8.50)
  @Column({ type: 'decimal', precision: 4, scale: 2, transformer: decimalANumero })
  promedio!: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  documento!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 10, default: 'ACTIVO' })
  estado!: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
