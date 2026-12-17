import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpUniversidadClient } from '../http/http-universidad.client';
import {
  calcularAnioAcademico,
  type EstadisticaUniversidad,
  type EstadoAcademico,
  type AcademicRecord,
  type ValidacionUnificada,
} from '../interfaces/academic-record.interface';
import type { UniversityProvider } from '../interfaces/university-provider.interface';

type EstadoUpds = 'A' | 'I' | 'G';

interface EstudianteUpds {
  stuId: number;
  stuCodigo: string;
  stuNombres: string;
  stuApPaterno: string;
  stuApMaterno: string | null;
  stuCarrera: { carCodigo: string; carNombre: string };
  stuSemestre: number;
  stuPromedio: number;
  stuCi: string;
  stuCorreo: string;
  stuEstado: EstadoUpds;
  stuFechaIngreso: string | null;
}

interface ValidacionUpds {
  stuCodigo: string;
  stuEstado: EstadoUpds;
  stuValido: boolean;
}

interface EstadisticasUpds {
  stuTotal: number;
  stuActivos: number;
  stuInactivos: number;
  stuGraduados: number;
  stuPromedioGeneral: number;
  stuPorCarrera: Record<string, number>;
}

const ESTADOS: Record<EstadoUpds, EstadoAcademico> = {
  A: 'ACTIVO',
  I: 'INACTIVO',
  G: 'GRADUADO',
};

@Injectable()
export class UniversityBAdapter implements UniversityProvider {
  readonly universidad = 'UPDS' as const;
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpUniversidadClient,
    config: ConfigService,
  ) {
    this.baseUrl = `${config.getOrThrow<string>('UPDS_API_URL')}/students`;
  }

  async listarEstudiantes(): Promise<AcademicRecord[]> {
    const datos = await this.http.get<EstudianteUpds[]>(this.universidad, this.baseUrl);
    return (datos ?? []).map((estudiante) => this.convertir(estudiante));
  }

  async buscarPorCodigo(codigo: string): Promise<AcademicRecord | null> {
    const estudiantes = await this.listarEstudiantes();
    return (
      estudiantes.find(
        (estudiante) => estudiante.codRegistro.toUpperCase() === codigo.toUpperCase(),
      ) ?? null
    );
  }

  async buscarPorDocumento(documento: string): Promise<AcademicRecord[]> {
    const datos = await this.http.get<EstudianteUpds[]>(
      this.universidad,
      `${this.baseUrl}/document/${encodeURIComponent(documento)}`,
    );
    return (datos ?? []).map((estudiante) => this.convertir(estudiante));
  }

  async validarInscripcion(codigo: string): Promise<ValidacionUnificada | null> {
    const dato = await this.http.get<ValidacionUpds>(
      this.universidad,
      `${this.baseUrl}/validate/${encodeURIComponent(codigo)}`,
    );
    if (!dato) {
      return null;
    }
    return {
      codRegistro: dato.stuCodigo,
      universidad: this.universidad,
      estado: ESTADOS[dato.stuEstado],
      valido: dato.stuValido,
    };
  }

  async obtenerEstadisticas(): Promise<EstadisticaUniversidad> {
    const dato = await this.http.get<EstadisticasUpds>(
      this.universidad,
      `${this.baseUrl}/statistics`,
    );
    return {
      universidad: this.universidad,
      total: dato?.stuTotal ?? 0,
      activos: dato?.stuActivos ?? 0,
      inactivos: dato?.stuInactivos ?? 0,
      graduados: dato?.stuGraduados ?? 0,
      promedioGeneral: Number(dato?.stuPromedioGeneral ?? 0),
      porCarrera: dato?.stuPorCarrera ?? {},
    };
  }

  private convertir(estudiante: EstudianteUpds): AcademicRecord {
    const nombre = [estudiante.stuNombres, estudiante.stuApPaterno, estudiante.stuApMaterno]
      .filter((parte) => parte)
      .join(' ');

    return {
      codRegistro: estudiante.stuCodigo,
      universidad: this.universidad,
      nombreCompleto: nombre,
      carrera: estudiante.stuCarrera?.carNombre ?? '',
      semestre: Number(estudiante.stuSemestre),
      anioAcademico: calcularAnioAcademico(Number(estudiante.stuSemestre)),
      promedio: Number(estudiante.stuPromedio),
      documento: estudiante.stuCi,
      email: estudiante.stuCorreo,
      estado: ESTADOS[estudiante.stuEstado],
      fechaIngreso: estudiante.stuFechaIngreso,
    };
  }
}
