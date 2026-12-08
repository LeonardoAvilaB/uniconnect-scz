import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, MoreThanOrEqual, Repository } from 'typeorm';
import { StudentEntity } from './entities/student.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(StudentEntity)
    private readonly repository: Repository<StudentEntity>,
  ) {}

  FindAll(): Promise<StudentEntity[]> {
    return this.repository.find();
  }

  async FindById(id: number) {
    const student = await this.repository.findOneBy({ id });
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  FindByDocument(documento: string) {
    return this.repository.findBy({ documento });
  }

  FindActive() {
    return this.repository.findBy({ estado: 'ACTIVO' });
  }

  async ValidateEnrollment(matricula: string) {
    const student = await this.repository.findOneBy({ matricula });
    if (!student) {
      throw new NotFoundException('Matrícula no encontrada');
    }
    return {
      matricula: student.matricula,
      estado: student.estado,
      valido: student.estado === 'ACTIVO',
    };
  }

  findBySemester(semestre: number) {
    if (semestre < 1 || semestre > 10) {
      throw new BadRequestException('El semestre debe estar entre 1 y 10');
    }
    return this.repository.findBy({ semestre });
  }

  async findByCareer(carrera: string) {
    const texto = carrera.trim();
    if (texto.length < 3) {
      throw new BadRequestException(
        'La carrera debe tener al menos 3 caracteres',
      );
    }

    const resultado = await this.repository.findBy({
      carrera: ILike(`%${texto}%`), 
    });

    if (resultado.length === 0) {
      throw new NotFoundException(
        `No se encontraron estudiantes en la carrera "${texto}"`,
      );
    }
    return resultado;
  }

  findGraduated() {
    return this.repository.findBy({ estado: 'GRADUADO' });
  }

  findByMinAverage(promedio: number) {
    if (promedio < 0 || promedio > 10) {
      throw new BadRequestException('El promedio debe estar entre 0 y 10');
    }
    return this.repository.findBy({
      promedio: MoreThanOrEqual(promedio), 
    });
  }

  async getStatistics() {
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

/**
@Injectable()
export class StudentsService {
  private readonly students: Student[] = STUDENTS;

  findAll(): Student[] {
    return this.students;
  }

  findById(id: number): Student {
    const student = this.students.find((item) => item.id === id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  findByDocument(documento: string): Student[] {
    return this.students.filter((item) => item.documento === documento);
  }

  findActive(): Student[] {
    return this.students.filter((item) => item.estado === 'ACTIVO');
  }

  validateEnrollment(matricula: string) {
    const student = this.students.find((item) => item.matricula === matricula);
    if (!student) {
      throw new NotFoundException('Matrícula no encontrada');
    }
    return {
      matricula: student.matricula,
      estado: student.estado,
      valido: student.estado === 'ACTIVO',
    };
  }

  findBySemester(semestre: number): Student[] {
    if (semestre < 1 || semestre > 10) {
      throw new BadRequestException('El semestre debe estar entre 1 y 10');
    }
    return this.students.filter((item) => item.semestre === semestre);
  }

  // Compara sin importar mayúsculas ni tildes ("sistemas" = "Sistemas")
  findByCareer(carrera: string): Student[] {
    const texto = carrera.trim();
    if (texto.length < 3) {
      throw new BadRequestException(
        'La carrera debe tener al menos 3 caracteres',
      );
    }

    const normalizar = (valor: string) =>
      valor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const resultado = this.students.filter((item) =>
      normalizar(item.carrera).includes(normalizar(texto)),
    );

    if (resultado.length === 0) {
      throw new NotFoundException(
        `No se encontraron estudiantes en la carrera "${texto}"`,
      );
    }
    return resultado;
  }

  findGraduated(): Student[] {
    return this.students.filter((item) => item.estado === 'GRADUADO');
  }

  findByMinAverage(promedio: number): Student[] {
    if (promedio < 0 || promedio > 10) {
      throw new BadRequestException('El promedio debe estar entre 0 y 10');
    }
    return this.students.filter((item) => item.promedio >= promedio);
  }

  getStatistics() {
    const total = this.students.length;
    const promedioGeneral =
      total === 0
        ? 0
        : this.students.reduce((suma, item) => suma + item.promedio, 0) / total;

    const porCarrera: Record<string, number> = {};
    for (const item of this.students) {
      porCarrera[item.carrera] = (porCarrera[item.carrera] ?? 0) + 1;
    }

    return {
      totalEstudiantes: total,
      activos: this.students.filter((item) => item.estado === 'ACTIVO').length,
      inactivos: this.students.filter((item) => item.estado === 'INACTIVO').length,
      graduados: this.students.filter((item) => item.estado === 'GRADUADO').length,
      promedioGeneral: Number(promedioGeneral.toFixed(2)),
      estudiantesPorCarrera: porCarrera,
    };
  }
}*/
