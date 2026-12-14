import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import type {
  StudentChanges,
  StudentsRepository,
} from './repositories/student.repository.interface';
import type { Student } from './interfaces/student.interface';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PatchStudentDto } from './dto/patch-student.dto';

type Estado = Student['estado'];

const ESTADOS: Estado[] = ['ACTIVO', 'INACTIVO', 'GRADUADO'];

@Injectable()
export class StudentsService {
  constructor(
    @Inject(STUDENTS_REPOSITORY)
    private readonly repository: StudentsRepository,
  ) {}

  FindAll() {
    return this.repository.findAll();
  }

  async FindById(id: number) {
    const student = await this.repository.findById(id);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  async FindByEnrollment(matricula: string) {
    const student = await this.repository.findByEnrollment(matricula);
    if (!student) {
      throw new NotFoundException(
        `No existe un estudiante con la matrícula ${matricula}`,
      );
    }
    return student;
  }

  FindByDocument(documento: string) {
    return this.repository.findByDocument(documento);
  }

  FindActive() {
    return this.repository.findActive();
  }

  findByStatus(estado: string) {
    const valor = estado.trim().toUpperCase() as Estado;
    if (!ESTADOS.includes(valor)) {
      throw new BadRequestException(
        'El estado debe ser ACTIVO, INACTIVO o GRADUADO',
      );
    }
    return this.repository.findByStatus(valor);
  }

  async ValidateEnrollment(matricula: string) {
    const student = await this.repository.findByEnrollment(matricula);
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
    return this.repository.findBySemester(semestre);
  }

  async findByCareer(carrera: string) {
    const texto = carrera.trim();
    if (texto.length < 3) {
      throw new BadRequestException(
        'La carrera debe tener al menos 3 caracteres',
      );
    }

    const resultado = await this.repository.findByCareer(texto);
    if (resultado.length === 0) {
      throw new NotFoundException(
        `No se encontraron estudiantes en la carrera "${texto}"`,
      );
    }
    return resultado;
  }

  findGraduated() {
    return this.repository.findGraduated();
  }

  findByMinAverage(promedio: number) {
    if (promedio < 0 || promedio > 100) {
      throw new BadRequestException('El promedio debe estar entre 0 y 100');
    }
    return this.repository.findByMinAverage(promedio);
  }

  getStatistics() {
    return this.repository.getStatistics();
  }

  async create(dto: CreateStudentDto) {
    await this.ensureUnique({
      matricula: dto.matricula,
      documento: dto.documento,
      email: dto.email,
    });

    return this.repository.create({
      nombres: dto.nombres,
      apellidos: dto.apellidos,
      matricula: dto.matricula,
      carrera: dto.carrera,
      semestre: dto.semestre,
      promedio: dto.promedio,
      documento: dto.documento,
      email: dto.email,
      estado: dto.estado ?? 'ACTIVO',
    });
  }

  async update(id: number, dto: UpdateStudentDto) {
    await this.FindById(id);
    await this.ensureUnique({ documento: dto.documento, email: dto.email }, id);

    return this.save(id, {
      nombres: dto.nombres,
      apellidos: dto.apellidos,
      carrera: dto.carrera,
      semestre: dto.semestre,
      promedio: dto.promedio,
      documento: dto.documento,
      email: dto.email,
    });
  }

  async patch(id: number, dto: PatchStudentDto) {
    const changes: StudentChanges = Object.fromEntries(
      Object.entries(dto).filter(([, valor]) => valor !== undefined),
    );

    if (Object.keys(changes).length === 0) {
      throw new BadRequestException(
        'Debe enviar al menos un campo para actualizar',
      );
    }

    await this.FindById(id);
    await this.ensureUnique(
      { documento: changes.documento, email: changes.email },
      id,
    );

    return this.save(id, changes);
  }

  async changeStatus(id: number, estado: Estado) {
    const student = await this.FindById(id);
    this.validateTransition(student.estado, estado);
    return this.save(id, { estado });
  }

  async updateSemester(id: number, semestre: number) {
    const student = await this.FindById(id);
    if (student.estado !== 'ACTIVO') {
      throw new BadRequestException(
        `No se puede cambiar el semestre de un estudiante ${student.estado}`,
      );
    }
    if (student.semestre === semestre) {
      throw new BadRequestException(
        `El estudiante ya se encuentra en el semestre ${semestre}`,
      );
    }
    return this.save(id, { semestre });
  }

  async remove(id: number) {
    const student = await this.changeStatus(id, 'INACTIVO');
    return {
      message: 'Estudiante dado de baja (estado INACTIVO)',
      student,
    };
  }

  private async save(id: number, changes: StudentChanges) {
    const student = await this.repository.update(id, changes);
    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }
    return student;
  }

  private validateTransition(actual: Estado, nuevo: Estado) {
    if (actual === nuevo) {
      throw new BadRequestException(
        `El estudiante ya se encuentra en estado ${nuevo}`,
      );
    }
    if (actual === 'GRADUADO') {
      throw new BadRequestException(
        'Un estudiante GRADUADO no puede cambiar de estado',
      );
    }
    if (actual === 'INACTIVO' && nuevo === 'GRADUADO') {
      throw new BadRequestException(
        'Un estudiante INACTIVO no puede graduarse; primero debe reactivarse',
      );
    }
  }

  private async ensureUnique(
    valores: { matricula?: string; documento?: string; email?: string },
    excluirId?: number,
  ) {
    if (valores.matricula) {
      const existente = await this.repository.findByEnrollment(
        valores.matricula,
      );
      if (existente && existente.id !== excluirId) {
        throw new ConflictException(
          `Ya existe un estudiante con la matrícula ${valores.matricula}`,
        );
      }
    }

    if (valores.documento) {
      const existentes = await this.repository.findByDocument(
        valores.documento,
      );
      if (existentes.some((s) => s.id !== excluirId)) {
        throw new ConflictException(
          `Ya existe un estudiante con el documento ${valores.documento}`,
        );
      }
    }

    if (valores.email) {
      const existente = await this.repository.findByEmail(valores.email);
      if (existente && existente.id !== excluirId) {
        throw new ConflictException(
          `Ya existe un estudiante con el email ${valores.email}`,
        );
      }
    }
  }
}
