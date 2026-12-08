import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, MoreThanOrEqual, Repository } from 'typeorm';

import { StudentEntity } from '../entities/student.entity';
import type {
  AcademicStatistics,
  StudentsRepository,
} from './student.repository.interface';

@Injectable()
export class TypeOrmStudentRepository implements StudentsRepository {
  constructor(
    @InjectRepository(StudentEntity)
    private readonly repository: Repository<StudentEntity>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  findById(id: number) {
    return this.repository.findOneBy({ id });
  }

  findByDocument(documento: string) {
    return this.repository.findBy({ documento });
  }

  findByEnrollment(matricula: string) {
    return this.repository.findOneBy({ matricula });
  }

  findActive() {
    return this.repository.findBy({ estado: 'ACTIVO' });
  }

  findBySemester(semestre: number) {
    return this.repository.findBy({ semestre });
  }

  findByCareer(carrera: string) {
    return this.repository.findBy({ carrera: ILike(`%${carrera}%`) });
  }

  findGraduated() {
    return this.repository.findBy({ estado: 'GRADUADO' });
  }

  findByMinAverage(promedio: number) {
    return this.repository.findBy({ promedio: MoreThanOrEqual(promedio) });
  }

  async getStatistics(): Promise<AcademicStatistics> {
    const [total, activos, inactivos, graduados] = await Promise.all([
      this.repository.count(),
      this.repository.count({ where: { estado: 'ACTIVO' } }),
      this.repository.count({ where: { estado: 'INACTIVO' } }),
      this.repository.count({ where: { estado: 'GRADUADO' } }),
    ]);

    const promedioRaw = await this.repository
      .createQueryBuilder('s')
      .select('AVG(s.promedio)', 'promedio')
      .getRawOne<{ promedio: string | null }>();

    const carreras = await this.repository
      .createQueryBuilder('s')
      .select('s.carrera', 'carrera')
      .addSelect('COUNT(*)', 'cantidad')
      .groupBy('s.carrera')
      .getRawMany<{ carrera: string; cantidad: string }>();

    const porCarrera: Record<string, number> = {};
    for (const fila of carreras) {
      porCarrera[fila.carrera] = Number(fila.cantidad);
    }

    return {
      totalEstudiantes: total,
      activos,
      inactivos,
      graduados,
      promedioGeneral: Number(Number(promedioRaw?.promedio ?? 0).toFixed(2)),
      estudiantesPorCarrera: porCarrera,
    };
  }
}
