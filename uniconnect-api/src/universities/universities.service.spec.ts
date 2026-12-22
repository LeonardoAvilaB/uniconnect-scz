import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type {
  AcademicRecord,
  Universidad,
} from './interfaces/academic-record.interface';
import type { UniversityProvider } from './interfaces/university-provider.interface';
import { UniversitiesService } from './universities.service';

function registro(
  universidad: Universidad,
  codigo: string,
  documento = '111',
): AcademicRecord {
  return {
    codRegistro: codigo,
    universidad,
    nombreCompleto: `Estudiante ${codigo}`,
    carrera: 'Ingeniería de Sistemas',
    semestre: 5,
    anioAcademico: 3,
    promedio: 80,
    documento,
    email: `${codigo}@demo.bo`,
    estado: 'ACTIVO',
    fechaIngreso: null,
  };
}

function proveedor(
  universidad: Universidad,
  datos: AcademicRecord[] | Error,
): UniversityProvider {
  const responder = () =>
    datos instanceof Error ? Promise.reject(datos) : Promise.resolve(datos);
  return {
    universidad,
    listarEstudiantes: jest.fn(responder),
    buscarPorDocumento: jest.fn((documento: string) =>
      datos instanceof Error
        ? Promise.reject(datos)
        : Promise.resolve(datos.filter((r) => r.documento === documento)),
    ),
    buscarPorCodigo: jest.fn(),
    validarInscripcion: jest.fn(),
    obtenerEstadisticas: jest.fn(),
  } as UniversityProvider;
}

describe('UniversitiesService: consulta paralela y tolerancia a fallos', () => {
  it('junta los estudiantes de las tres universidades en una sola lista', async () => {
    const servicio = new UniversitiesService([
      proveedor('UDI', [registro('UDI', 'A1'), registro('UDI', 'A2')]),
      proveedor('UPDS', [registro('UPDS', 'B1')]),
      proveedor('UPSA', [registro('UPSA', 'C1')]),
    ]);

    const respuesta = await servicio.listarTodos();

    expect(respuesta.total).toBe(4);
    expect(respuesta.fuentes.every((fuente) => fuente.disponible)).toBe(true);
    expect(respuesta.datos.map((r) => r.universidad)).toEqual([
      'UDI',
      'UDI',
      'UPDS',
      'UPSA',
    ]);
  });

  it('si una universidad falla, responde con las demás y lo informa en fuentes (Promise.allSettled)', async () => {
    const servicio = new UniversitiesService([
      proveedor('UDI', [registro('UDI', 'A1')]),
      proveedor('UPDS', [registro('UPDS', 'B1')]),
      proveedor('UPSA', new Error('La API de UPSA no está disponible')),
    ]);

    const respuesta = await servicio.listarTodos();

    expect(respuesta.total).toBe(2);
    expect(respuesta.fuentes).toEqual([
      { universidad: 'UDI', disponible: true },
      { universidad: 'UPDS', disponible: true },
      {
        universidad: 'UPSA',
        disponible: false,
        error: 'La API de UPSA no está disponible',
      },
    ]);
  });

  it('si ninguna universidad responde, lanza 503', async () => {
    const servicio = new UniversitiesService([
      proveedor('UDI', new Error('caída')),
      proveedor('UPDS', new Error('caída')),
      proveedor('UPSA', new Error('caída')),
    ]);

    await expect(servicio.listarTodos()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('consulta a las tres universidades al mismo tiempo, no una tras otra', async () => {
    const lento = (universidad: Universidad): UniversityProvider => ({
      ...proveedor(universidad, []),
      listarEstudiantes: jest.fn(
        () =>
          new Promise<AcademicRecord[]>((resolver) =>
            setTimeout(
              () => resolver([registro(universidad, universidad)]),
              150,
            ),
          ),
      ),
    });
    const servicio = new UniversitiesService([
      lento('UDI'),
      lento('UPDS'),
      lento('UPSA'),
    ]);

    const inicio = Date.now();
    await servicio.listarTodos();

    expect(Date.now() - inicio).toBeLessThan(400);
  });

  it('busca un documento en todas las universidades y devuelve cada coincidencia', async () => {
    const servicio = new UniversitiesService([
      proveedor('UDI', [registro('UDI', 'A1', '4960980')]),
      proveedor('UPDS', [
        registro('UPDS', 'B1', '4960980'),
        registro('UPDS', 'B2', '999'),
      ]),
      proveedor('UPSA', [registro('UPSA', 'C1', '777')]),
    ]);

    const respuesta = await servicio.buscarPorDocumento('4960980');

    expect(respuesta.total).toBe(2);
    expect(respuesta.datos.map((r) => r.universidad)).toEqual(['UDI', 'UPDS']);
  });

  it('rechaza una universidad que no tiene adaptador registrado', async () => {
    const servicio = new UniversitiesService([proveedor('UDI', [])]);
    await expect(servicio.listarPorUniversidad('UAGRM')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('agregar una cuarta universidad solo requiere registrar otro proveedor', async () => {
    const cuarta = {
      ...proveedor('UDI', [registro('UDI', 'D1')]),
      universidad: 'UAGRM',
    } as unknown as UniversityProvider;
    const servicio = new UniversitiesService([
      proveedor('UDI', [registro('UDI', 'A1')]),
      proveedor('UPDS', []),
      proveedor('UPSA', []),
      cuarta,
    ]);

    const respuesta = await servicio.listarTodos();

    expect(respuesta.fuentes).toHaveLength(4);
    expect(respuesta.total).toBe(2);
  });
});
