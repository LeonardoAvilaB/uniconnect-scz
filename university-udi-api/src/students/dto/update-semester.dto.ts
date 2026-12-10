import { IsInt, Max, Min } from 'class-validator';

export class UpdateSemesterDto {
  @IsInt({ message: 'El semestre debe ser un número entero' })
  @Min(1, { message: 'El semestre debe estar entre 1 y 10' })
  @Max(10, { message: 'El semestre debe estar entre 1 y 10' })
  semestre: number;
}
