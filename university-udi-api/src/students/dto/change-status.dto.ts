import { IsIn } from 'class-validator';

export class ChangeStatusDto {
  @IsIn(['ACTIVO', 'INACTIVO', 'GRADUADO'], {
    message: 'El estado debe ser ACTIVO, INACTIVO o GRADUADO',
  })
  estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
