import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { InternshipApplication } from '../entities/internship-application.entity';
import type { EstadoSolicitud } from '../interfaces/internship-application.interface';
import type {
  InternshipsRepository,
  NewInternshipApplication,
} from './internship.repository.interface';

@Injectable()
export class TypeOrmInternshipsRepository implements InternshipsRepository {
  constructor(
    @InjectRepository(InternshipApplication)
    private readonly repository: Repository<InternshipApplication>,
  ) {}

  findAll() {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  findById(id: number) {
    return this.repository.findOneBy({ id });
  }

  findByMatricula(matricula: string) {
    return this.repository.find({
      where: { matricula },
      order: { fechaSolicitud: 'DESC' },
    });
  }

  findVigenteByMatricula(matricula: string) {
    return this.repository.findOneBy({
      matricula,
      estado: In(['PENDIENTE', 'APROBADA']),
    });
  }

  async create(data: NewInternshipApplication) {
    const { id } = await this.repository.save(this.repository.create(data));
    return this.repository.findOneByOrFail({ id });
  }

  async updateStatus(id: number, estado: EstadoSolicitud) {
    await this.repository.update(id, { estado });
    return this.findById(id);
  }
}
