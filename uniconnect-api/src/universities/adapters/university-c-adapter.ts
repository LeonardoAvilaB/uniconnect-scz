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

interface EstudianteUpsa {
  student_id: string;
  full_name: string;
  program: string;
  current_semester: number;
  gpa: number;
  national_id: string;
  institutional_email: string;
  is_active: boolean;
  is_graduated: boolean;
  enrollment_date: string | null;
}

interface ValidacionUpsa {
  student_id: string;
  is_active: boolean;
  is_graduated: boolean;
  valid: boolean;
}

interface EstadisticasUpsa {
  total_students: number;
  active: number;
  inactive: number;
  graduated: number;
  average_gpa: number;
  students_by_program: Record<string, number>;
}

@Injectable()
export class UniversityCAdapter implements UniversityProvider {
  readonly universidad = 'UPSA' as const;
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpUniversidadClient,
    config: ConfigService,
  ) {
    this.baseUrl = `${config.getOrThrow<string>('UPSA_API_URL')}/students`;
  }

  async listarEstudiantes(): Promise<AcademicRecord[]> {
    const datos = await this.http.get<EstudianteUpsa[]>(this.universidad, this.baseUrl);
    return (datos ?? []).map((estudiante) => this.convertir(estudiante));
  }

  async buscarPorCodigo(codigo: string): Promise<AcademicRecord | null> {
    const dato = await this.http.get<EstudianteUpsa>(
      this.universidad,
      `${this.baseUrl}/${encodeURIComponent(codigo)}`,
    );
    return dato ? this.convertir(dato) : null;
  }

  async buscarPorDocumento(documento: string): Promise<AcademicRecord[]> {
    const datos = await this.http.get<EstudianteUpsa[]>(
      this.universidad,
      `${this.baseUrl}/document/${encodeURIComponent(documento)}`,
    );
    return (datos ?? []).map((estudiante) => this.convertir(estudiante));
  }

  async validarInscripcion(codigo: string): Promise<ValidacionUnificada | null> {
    const dato = await this.http.get<ValidacionUpsa>(
      this.universidad,
      `${this.baseUrl}/validate/${encodeURIComponent(codigo)}`,
    );
    if (!dato) {
      return null;
    }
    return {
      codRegistro: dato.student_id,
      universidad: this.universidad,
      estado: this.estado(dato.is_active, dato.is_graduated),
      valido: dato.valid,
    };
  }

  async obtenerEstadisticas(): Promise<EstadisticaUniversidad> {
    const dato = await this.http.get<EstadisticasUpsa>(
      this.universidad,
      `${this.baseUrl}/statistics`,
    );
    return {
      universidad: this.universidad,
      total: dato?.total_students ?? 0,
      activos: dato?.active ?? 0,
      inactivos: dato?.inactive ?? 0,
      graduados: dato?.graduated ?? 0,
      promedioGeneral: this.escalar(dato?.average_gpa ?? 0),
      porCarrera: dato?.students_by_program ?? {},
    };
  }

  private convertir(estudiante: EstudianteUpsa): AcademicRecord {
    return {
      codRegistro: estudiante.student_id,
      universidad: this.universidad,
      nombreCompleto: estudiante.full_name,
      carrera: estudiante.program,
      semestre: Number(estudiante.current_semester),
      anioAcademico: calcularAnioAcademico(Number(estudiante.current_semester)),
      promedio: this.escalar(estudiante.gpa),
      documento: estudiante.national_id,
      email: estudiante.institutional_email,
      estado: this.estado(estudiante.is_active, estudiante.is_graduated),
      fechaIngreso: estudiante.enrollment_date
        ? estudiante.enrollment_date.slice(0, 10)
        : null,
    };
  }

  private estado(activo: boolean, graduado: boolean): EstadoAcademico {
    if (graduado) {
      return 'GRADUADO';
    }
    return activo ? 'ACTIVO' : 'INACTIVO';
  }

  private escalar(gpa: number): number {
    return Math.round(Number(gpa) * 25 * 100) / 100;
  }
}
