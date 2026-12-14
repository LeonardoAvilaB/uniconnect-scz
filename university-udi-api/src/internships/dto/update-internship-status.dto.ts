import { IsIn } from 'class-validator';

export class UpdateInternshipStatusDto {
  @IsIn(['APROBADA', 'RECHAZADA'], {
    message: 'El estado debe ser APROBADA o RECHAZADA',
  })
  estado: 'APROBADA' | 'RECHAZADA';
}
