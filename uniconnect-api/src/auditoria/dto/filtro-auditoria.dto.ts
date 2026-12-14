import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

export class FiltroAuditoriaDto {
  @IsOptional()
  @IsEmail({}, { message: 'El email no tiene un formato válido' })
  email?: string;

  @IsOptional()
  @IsIn(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], {
    message: 'El método debe ser GET, POST, PUT, PATCH o DELETE',
  })
  metodo?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El statusCode debe ser un número entero' })
  statusCode?: number;

  @IsOptional()
  @IsDateString({}, { message: 'desde debe ser una fecha (AAAA-MM-DD)' })
  desde?: string;

  @IsOptional()
  @IsDateString({}, { message: 'hasta debe ser una fecha (AAAA-MM-DD)' })
  hasta?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor o igual a 1' })
  pagina?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe estar entre 1 y 100' })
  @Max(100, { message: 'El límite debe estar entre 1 y 100' })
  limite?: number;
}
