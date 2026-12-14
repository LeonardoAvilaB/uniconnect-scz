import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  MODALIDADES,
  type Modalidad,
} from '../interfaces/internship-application.interface';


export class CreateInternshipDto {
  @IsString({ message: 'La matricula debe estar en formato de texto' })
  @IsNotEmpty({ message: 'La matricula es obligatoria' })
  @MaxLength(20, { message: 'La matricula no puede superar los 20 caracteres' })
  matricula: string;

  
  @IsString({ message: 'La empresa debe ser texto' })
  @IsNotEmpty({ message: 'La empresa no puede estar vacía' })
  @MaxLength(150, { message: 'La empresa no puede superar 150 caracteres' })
  empresa: string;

  @IsString({ message: 'El área debe ser texto' })
  @IsNotEmpty({ message: 'El área no puede estar vacía' })
  @MaxLength(100, { message: 'El área no puede superar 100 caracteres' })
  area: string;

  @IsInt({ message: 'Las horas deben ser un número entero' })
  @Min(120, { message: 'La duración debe ser de 120 a 480 horas' })
  @Max(480, { message: 'La duración debe ser de 120 a 480 horas' })
  horas: number;

  @IsIn(MODALIDADES, {
    message: 'La modalidad debe ser PRESENCIAL, REMOTA o HIBRIDA',
  })
  modalidad: Modalidad;
}
