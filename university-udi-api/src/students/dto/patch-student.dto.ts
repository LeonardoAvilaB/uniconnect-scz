import {
  IsEmail,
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

export class PatchStudentDto {
  @IsOptional()
  @IsString({ message: 'Los nombres deben ser texto' })
  @IsNotEmpty({ message: 'Los nombres no pueden estar vacíos' })
  @MaxLength(100, { message: 'Los nombres no pueden superar 100 caracteres' })
  nombres?: string;

  @IsOptional()
  @IsString({ message: 'Los apellidos deben ser texto' })
  @IsNotEmpty({ message: 'Los apellidos no pueden estar vacíos' })
  @MaxLength(100, { message: 'Los apellidos no pueden superar 100 caracteres' })
  apellidos?: string;

  @IsOptional()
  @IsString({ message: 'La carrera debe ser texto' })
  @IsNotEmpty({ message: 'La carrera no puede estar vacía' })
  @MaxLength(100, { message: 'La carrera no puede superar 100 caracteres' })
  carrera?: string;

  @IsOptional()
  @IsInt({ message: 'El semestre debe ser un número entero' })
  @Min(1, { message: 'El semestre debe estar entre 1 y 10' })
  @Max(10, { message: 'El semestre debe estar entre 1 y 10' })
  semestre?: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El promedio debe ser un número con máximo 2 decimales' },
  )
  @Min(0, { message: 'El promedio debe estar entre 0 y 100' })
  @Max(100, { message: 'El promedio debe estar entre 0 y 100' })
  promedio?: number;

  @IsOptional()
  @Matches(/^\d{5,15}$/, {
    message: 'El documento debe tener entre 5 y 15 dígitos',
  })
  documento?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El email no tiene un formato válido' })
  email?: string;
}
