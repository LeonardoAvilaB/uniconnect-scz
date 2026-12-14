import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import type { Student } from '../students/interfaces/student.interface';
import { StudentsService } from '../students/students.service';
import { CreateInternshipDto } from './dto/create-internship.dto';
import type { EstadoSolicitud } from './interfaces/internship-application.interface';
import { INTERNSHIPS_REPOSITORY } from './repositories/internship.repository.interface';
import type { InternshipsRepository } from './repositories/internship.repository.interface';

const SEMESTRE_MINIMO = 5;
const PROMEDIO_MINIMO = 80;

@Injectable()
export class InternshipsService {
  constructor(
    @Inject(INTERNSHIPS_REPOSITORY)
    private readonly repository: InternshipsRepository,
    private readonly studentsService: StudentsService,
  ) {}

  findAll() {
    return this.repository.findAll();
  }

  async findById(id: number) {
    const solicitud = await this.repository.findById(id);
    if (!solicitud) {
      throw new NotFoundException('Solicitud de pasantía no encontrada');
    }
    return solicitud;
  }

  async findByMatricula(matricula: string) {
    const estudiante = await this.studentsService.FindByEnrollment(matricula);
    return this.repository.findByMatricula(estudiante.matricula);
  }
  
  async create(dto: CreateInternshipDto) {
    const estudiante = await this.studentsService.FindByEnrollment(dto.matricula);
    this.validarRequisitos(estudiante);

    const vigente = await this.repository.findVigenteByMatricula(
      estudiante.matricula,
    );
    if (vigente) {
      throw new ConflictException(
        `El estudiante ${estudiante.matricula} ya tiene una solicitud ${vigente.estado} (id ${vigente.id})`,
      );
    }

    return this.repository.create({
      matricula: estudiante.matricula,
      empresa: dto.empresa,
      area: dto.area,
      horas: dto.horas,
      modalidad: dto.modalidad,
    });
  }

  async changeStatus(id: number, estado: EstadoSolicitud) {
    const solicitud = await this.findById(id);
    if (solicitud.estado !== 'PENDIENTE') {
      throw new ConflictException(
        `La solicitud ya está ${solicitud.estado} y no puede cambiar de estado`,
      );
    }

    const actualizada = await this.repository.updateStatus(id, estado);
    if (!actualizada) {
      throw new NotFoundException('Solicitud de pasantía no encontrada');
    }
    return actualizada;
  }

  private validarRequisitos(estudiante: Student) {
    const incumplidos: string[] = [];

    if (estudiante.estado !== 'ACTIVO') {
      incumplidos.push(
        `El estudiante debe estar ACTIVO (estado actual: ${estudiante.estado})`,
      );
    }
    if (estudiante.semestre < SEMESTRE_MINIMO) {
      incumplidos.push(
        `El estudiante debe cursar quinto semestre o superior (semestre actual: ${estudiante.semestre})`,
      );
    }
    if (estudiante.promedio < PROMEDIO_MINIMO) {
      incumplidos.push(
        `El estudiante debe tener promedio igual o superior a ${PROMEDIO_MINIMO} (promedio actual: ${estudiante.promedio})`,
      );
    }

    if (incumplidos.length > 0) {
      throw new UnprocessableEntityException(incumplidos);
    }
  }
}
