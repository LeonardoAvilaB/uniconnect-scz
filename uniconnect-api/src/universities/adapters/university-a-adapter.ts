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

interface EstudianteUdi {
  id: number;
  nombres: string;
  apellidos: string;
  matricula: string;
  carrera: string;
  semestre: number;
  promedio: number;
  documento: string;
  email: string;
  estado: EstadoAcademico;
}

interface ValidacionUdi {
  matricula: string;
  estado: EstadoAcademico;
  valido: boolean;
}

interface EstadisticasUdi {
  totalEstudiantes: number;
  activos: number;
  inactivos: number;
  graduados: number;
  promedioGeneral: number;
  estudiantesPorCarrera: Record<string, number>;
}

@Injectable()
export class UniversityAAdapter implements UniversityProvider {
  readonly universidad = 'UDI' as const;
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpUniversidadClient,
    config: ConfigService,
  ) {
    this.baseUrl = `${config.getOrThrow<string>('UDI_API_URL')}/students`;
  }

  async listarEstudiantes(): Promise<AcademicRecord[]> {
    const datos = await this.http.get<EstudianteUdi[]>(this.universidad, this.baseUrl);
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
    const datos = await this.http.get<EstudianteUdi[]>(
      this.universidad,
      `${this.baseUrl}/document/${encodeURIComponent(documento)}`,
    );
    return (datos ?? []).map((estudiante) => this.convertir(estudiante));
  }

  async validarInscripcion(codigo: string): Promise<ValidacionUnificada | null> {
    const dato = await this.http.get<ValidacionUdi>(
      this.universidad,
      `${this.baseUrl}/validate/${encodeURIComponent(codigo)}`,
    );
    if (!dato) {
      return null;
    }
    return {
      codRegistro: dato.matricula,
      universidad: this.universidad,
      estado: dato.estado,
      valido: dato.valido,
    };
  }

  async obtenerEstadisticas(): Promise<EstadisticaUniversidad> {
    const dato = await this.http.get<EstadisticasUdi>(
      this.universidad,
      `${this.baseUrl}/statistics`,
    );
    return {
      universidad: this.universidad,
      total: dato?.totalEstudiantes ?? 0,
      activos: dato?.activos ?? 0,
      inactivos: dato?.inactivos ?? 0,
      graduados: dato?.graduados ?? 0,
      promedioGeneral: this.redondear(dato?.promedioGeneral ?? 0),
      porCarrera: dato?.estudiantesPorCarrera ?? {},
    };
  }

  private convertir(estudiante: EstudianteUdi): AcademicRecord {
    return {
      codRegistro: estudiante.matricula,
      universidad: this.universidad,
      nombreCompleto: `${estudiante.nombres} ${estudiante.apellidos}`.trim(),
      carrera: estudiante.carrera,
      semestre: Number(estudiante.semestre),
      anioAcademico: calcularAnioAcademico(Number(estudiante.semestre)),
      promedio: this.redondear(estudiante.promedio),
      documento: estudiante.documento,
      email: estudiante.email,
      estado: estudiante.estado,
      fechaIngreso: null,
    };
  }

  private redondear(promedio: number): number {
    return Math.round(Number(promedio) * 100) / 100;
  }
}
