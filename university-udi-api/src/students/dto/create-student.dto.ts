import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateStudentDto {
  @IsString({ message: 'Los nombres deben ser texto' })
  @IsNotEmpty({ message: 'Los nombres son obligatorios' })
  @MaxLength(100, { message: 'Los nombres no pueden superar 100 caracteres' })
  nombres: string;

  @IsString({ message: 'Los apellidos deben ser texto' })
  @IsNotEmpty({ message: 'Los apellidos son obligatorios' })
  @MaxLength(100, { message: 'Los apellidos no pueden superar 100 caracteres' })
  apellidos: string;

  @Matches(/^UDI-\d{4}-\d{4}$/, {
    message: 'La matrícula debe tener el formato UDI-AAAA-NNNN',
  })
  matricula: string;

  @IsString({ message: 'La carrera debe ser texto' })
  @IsNotEmpty({ message: 'La carrera es obligatoria' })
  @MaxLength(100, { message: 'La carrera no puede superar 100 caracteres' })
  carrera: string;

  @IsInt({ message: 'El semestre debe ser un número entero' })
  @Min(1, { message: 'El semestre debe estar entre 1 y 10' })
  @Max(10, { message: 'El semestre debe estar entre 1 y 10' })
  semestre: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El promedio debe ser un número con máximo 2 decimales' },
  )
  @Min(0, { message: 'El promedio debe estar entre 0 y 100' })
  @Max(100, { message: 'El promedio debe estar entre 0 y 100' })
  promedio: number;

  @Matches(/^\d{5,15}$/, {
    message: 'El documento debe tener entre 5 y 15 dígitos',
  })
  documento: string;

  @IsEmail({}, { message: 'El email no tiene un formato válido' })
  email: string;

  @IsOptional()
  @IsIn(['ACTIVO', 'INACTIVO', 'GRADUADO'], {
    message: 'El estado debe ser ACTIVO, INACTIVO o GRADUADO',
  })
  estado?: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
