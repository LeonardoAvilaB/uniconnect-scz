import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { Student } from './interfaces/student.interface';

// PostgreSQL devuelve los DECIMAL como texto; esto los convierte a number
const decimalToNumber = {
  to: (value: number) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};

// Tabla "students" en la base de datos de la UPSA (snake_case, en inglés)
@Entity({ name: 'students' })
export class StudentEntity implements Student {
  // El identificador es texto ('S-10045'), no autoincremental
  @PrimaryColumn({ type: 'varchar', length: 10 })
  student_id!: string;

  @Column({ type: 'varchar', length: 150 })
  full_name!: string;

  @Column({ type: 'varchar', length: 100 })
  program!: string;

  @Column({ type: 'int' })
  current_semester!: number;

  // Escala 0 - 4 (GPA)
  @Column({ type: 'decimal', precision: 3, scale: 2, transformer: decimalToNumber })
  gpa!: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  national_id!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  institutional_email!: string;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;

  @Column({ type: 'boolean', default: false })
  is_graduated!: boolean;

  @Column({ type: 'date' })
  enrollment_date!: string;
}
