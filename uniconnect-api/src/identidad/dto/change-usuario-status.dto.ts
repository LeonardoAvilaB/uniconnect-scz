import { IsBoolean } from 'class-validator';

export class ChangeUsuarioStatusDto {
  @IsBoolean({ message: 'El campo activo debe ser true o false' })
  activo: boolean;
}
