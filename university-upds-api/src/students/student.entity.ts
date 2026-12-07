import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Student } from './interfaces/student.interface';

// PostgreSQL devuelve los DECIMAL como texto; esto los convierte a number
const decimalANumero = {
  to: (valor: number) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};

// Carrera embebida: se guarda en la misma tabla como stu_carrera_codigo y stu_carrera_nombre
export class CarreraEmbebida {
  @Column({ name: 'codigo', type: 'varchar', length: 10 })
  carCodigo!: string;

  @Column({ name: 'nombre', type: 'varchar', length: 100 })
  carNombre!: string;
}

// Tabla "estudiantes" en la base de datos de la UPDS (columnas con prefijo stu_)
@Entity({ name: 'estudiantes' })
export class StudentEntity implements Student {
  @PrimaryGeneratedColumn({ name: 'stu_id' })
  stuId!: number;

  @Column({ name: 'stu_codigo', type: 'varchar', length: 20, unique: true })
  stuCodigo!: string;

  @Column({ name: 'stu_nombres', type: 'varchar', length: 100 })
  stuNombres!: string;

  @Column({ name: 'stu_ap_paterno', type: 'varchar', length: 60 })
  stuApPaterno!: string;

  @Column({ name: 'stu_ap_materno', type: 'varchar', length: 60 })
  stuApMaterno!: string;

  @Column(() => CarreraEmbebida, { prefix: 'stu_carrera_' })
  stuCarrera!: CarreraEmbebida;

  @Column({ name: 'stu_semestre', type: 'int' })
  stuSemestre!: number;

  // Escala 0 - 100
  @Column({ name: 'stu_promedio', type: 'decimal', precision: 5, scale: 2, transformer: decimalANumero })
  stuPromedio!: number;

  @Column({ name: 'stu_ci', type: 'varchar', length: 20, unique: true })
  stuCi!: string;

  @Column({ name: 'stu_correo', type: 'varchar', length: 120, unique: true })
  stuCorreo!: string;

  // A = Activo, I = Inactivo, G = Graduado
  @Column({ name: 'stu_estado', type: 'char', length: 1, default: 'A' })
  stuEstado!: 'A' | 'I' | 'G';

  @Column({ name: 'stu_fecha_ingreso', type: 'date' })
  stuFechaIngreso!: string;
}
