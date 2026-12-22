import { BadRequestException, NotFoundException } from '@nestjs/common';
import { STUDENTS } from './data/student.data';
import { MemoryStudentRepository } from './repositories/memory-students.repository';
import type { StudentsRepository } from './repositories/student.repository.interface';
import { StudentsService } from './students.service';

describe('Patrón Repository en la UDI', () => {
  let repositorio: StudentsRepository;
  let servicio: StudentsService;

  beforeEach(() => {
    repositorio = new MemoryStudentRepository();
    servicio = new StudentsService(repositorio);
  });

  it('el servicio funciona con cualquier implementación del repositorio (aquí, en memoria)', async () => {
    const todos = await servicio.FindAll();
    expect(todos.length).toBe(STUDENTS.length);
  });

  it('busca por documento a través del repositorio', async () => {
    const primero = STUDENTS[0];
    const encontrados = await servicio.FindByDocument(primero.documento);
    expect(encontrados.map((s) => s.matricula)).toContain(primero.matricula);
  });

  it('valida la inscripción: solo un estudiante ACTIVO es válido', async () => {
    const activo = STUDENTS.find((s) => s.estado === 'ACTIVO')!;
    const graduado = STUDENTS.find((s) => s.estado === 'GRADUADO')!;

    await expect(
      servicio.ValidateEnrollment(activo.matricula),
    ).resolves.toMatchObject({ valido: true });
    await expect(
      servicio.ValidateEnrollment(graduado.matricula),
    ).resolves.toMatchObject({ valido: false, estado: 'GRADUADO' });
  });

  it('responde 404 cuando la matrícula no existe', async () => {
    await expect(
      servicio.ValidateEnrollment('NO-EXISTE'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('valida el estado antes de consultar el repositorio', () => {
    expect(() => servicio.findByStatus('SUSPENDIDO')).toThrow(
      BadRequestException,
    );
  });

  it('el servicio no depende de TypeORM: un repositorio falso también sirve', async () => {
    const falso = {
      findAll: jest.fn().mockResolvedValue([]),
    } as unknown as StudentsRepository;
    await expect(new StudentsService(falso).FindAll()).resolves.toEqual([]);
    expect(falso.findAll).toHaveBeenCalled();
  });
});
