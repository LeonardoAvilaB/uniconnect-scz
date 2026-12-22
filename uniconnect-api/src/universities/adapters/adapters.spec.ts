import type { ConfigService } from '@nestjs/config';
import type { HttpUniversidadClient } from '../http/http-universidad.client';
import { UniversityAAdapter } from './university-a-adapter';
import { UniversityBAdapter } from './university-b-adapter';
import { UniversityCAdapter } from './university-c-adapter';

const config = {
  getOrThrow: (clave: string) => `http://${clave.toLowerCase()}`,
  get: () => undefined,
} as unknown as ConfigService;

function clienteQueDevuelve(datos: unknown) {
  const get = jest.fn().mockResolvedValue(datos);
  return { cliente: { get } as unknown as HttpUniversidadClient, get };
}

describe('Patrón Adapter: cada universidad se traduce al formato AcademicRecord', () => {
  it('UDI une nombres y apellidos y usa la matrícula como codRegistro', async () => {
    const { cliente, get } = clienteQueDevuelve([
      {
        id: 1,
        nombres: 'Fabricio',
        apellidos: 'Oliva Suárez',
        matricula: 'UDI-2022-001',
        carrera: 'Ingeniería de Sistemas',
        semestre: 7,
        promedio: 84.456,
        documento: '9508932',
        email: 'fabricio.oliva@university.edu',
        estado: 'ACTIVO',
      },
    ]);

    const [registro] = await new UniversityAAdapter(
      cliente,
      config,
    ).listarEstudiantes();

    expect(get).toHaveBeenCalledWith('UDI', 'http://udi_api_url/students');
    expect(registro).toEqual({
      codRegistro: 'UDI-2022-001',
      universidad: 'UDI',
      nombreCompleto: 'Fabricio Oliva Suárez',
      carrera: 'Ingeniería de Sistemas',
      semestre: 7,
      anioAcademico: 4,
      promedio: 84.46,
      documento: '9508932',
      email: 'fabricio.oliva@university.edu',
      estado: 'ACTIVO',
      fechaIngreso: null,
    });
  });

  it('UPDS traduce la letra del estado y arma el nombre con los dos apellidos', async () => {
    const { cliente } = clienteQueDevuelve([
      {
        stuId: 1,
        stuCodigo: 'UPDS-2020-0204',
        stuNombres: 'Ernesto',
        stuApPaterno: 'Choque',
        stuApMaterno: 'Vargas',
        stuCarrera: { carCodigo: 'SIS', carNombre: 'Ingeniería de Sistemas' },
        stuSemestre: 10,
        stuPromedio: 78.5,
        stuCi: '7204865',
        stuCorreo: 'echoque@upds.edu.bo',
        stuEstado: 'G',
        stuFechaIngreso: '2020-02-10',
      },
    ]);

    const [registro] = await new UniversityBAdapter(
      cliente,
      config,
    ).listarEstudiantes();

    expect(registro.nombreCompleto).toBe('Ernesto Choque Vargas');
    expect(registro.carrera).toBe('Ingeniería de Sistemas');
    expect(registro.estado).toBe('GRADUADO');
    expect(registro.anioAcademico).toBe(5);
    expect(registro.universidad).toBe('UPDS');
  });

  it.each([
    ['A', 'ACTIVO'],
    ['I', 'INACTIVO'],
    ['G', 'GRADUADO'],
  ])('UPDS: estado "%s" se convierte en %s', async (letra, esperado) => {
    const { cliente } = clienteQueDevuelve({
      stuCodigo: 'X',
      stuEstado: letra,
      stuValido: letra === 'A',
    });
    const validacion = await new UniversityBAdapter(
      cliente,
      config,
    ).validarInscripcion('X');
    expect(validacion?.estado).toBe(esperado);
  });

  it('UPSA escala el GPA de 0–4 a 0–100 y combina los dos booleanos del estado', async () => {
    const { cliente } = clienteQueDevuelve([
      {
        student_id: 'UPSA-21-0042',
        full_name: 'Ricardo Justiniano Antelo',
        program: 'Ingeniería de Sistemas',
        current_semester: 6,
        gpa: 3.4,
        national_id: '7366087',
        institutional_email: 'rjustiniano@upsa.edu.bo',
        is_active: true,
        is_graduated: false,
        enrollment_date: '2021-02-01T00:00:00Z',
      },
    ]);

    const [registro] = await new UniversityCAdapter(
      cliente,
      config,
    ).listarEstudiantes();

    expect(registro.promedio).toBe(85);
    expect(registro.estado).toBe('ACTIVO');
    expect(registro.fechaIngreso).toBe('2021-02-01');
    expect(registro.codRegistro).toBe('UPSA-21-0042');
  });

  it.each([
    [true, false, 'ACTIVO'],
    [false, false, 'INACTIVO'],
    [false, true, 'GRADUADO'],
    [true, true, 'GRADUADO'],
  ])(
    'UPSA: is_active=%s e is_graduated=%s → %s',
    async (activo, graduado, esperado) => {
      const { cliente } = clienteQueDevuelve({
        student_id: 'X',
        is_active: activo,
        is_graduated: graduado,
        valid: activo,
      });
      const validacion = await new UniversityCAdapter(
        cliente,
        config,
      ).validarInscripcion('X');
      expect(validacion?.estado).toBe(esperado);
    },
  );

  it('cuando la universidad no encuentra el registro (404) el adaptador devuelve null', async () => {
    const { cliente } = clienteQueDevuelve(null);
    await expect(
      new UniversityCAdapter(cliente, config).buscarPorCodigo('NO-EXISTE'),
    ).resolves.toBeNull();
  });
});
