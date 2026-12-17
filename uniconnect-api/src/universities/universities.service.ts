import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  UNIVERSIDADES,
  type EstadisticaUniversidad,
  type Universidad,
} from './interfaces/academic-record.interface';
import {
  UNIVERSITY_PROVIDERS,
  type UniversityProvider,
} from './interfaces/university-provider.interface';

interface ConsultaUniversidad<T> {
  universidad: Universidad;
  resultado: PromiseSettledResult<T>;
}

@Injectable()
export class UniversitiesService {
  private readonly proveedores: Map<Universidad, UniversityProvider>;

  constructor(
    @Inject(UNIVERSITY_PROVIDERS)
    proveedores: UniversityProvider[],
  ) {
    this.proveedores = new Map(
      proveedores.map((proveedor) => [proveedor.universidad, proveedor]),
    );
  }

  async listarTodos() {
    const consultas = await this.consultarTodas((proveedor) =>
      proveedor.listarEstudiantes(),
    );
    this.asegurarDisponibilidad(consultas);
    const datos = consultas.flatMap((consulta) =>
      consulta.resultado.status === 'fulfilled' ? consulta.resultado.value : [],
    );
    return { total: datos.length, fuentes: this.resumirFuentes(consultas), datos };
  }

  async listarPorUniversidad(universidad: string) {
    const proveedor = this.obtenerProveedor(universidad);
    const datos = await proveedor.listarEstudiantes();
    return { universidad: proveedor.universidad, total: datos.length, datos };
  }

  async buscarPorCodigo(universidad: string, codigo: string) {
    const proveedor = this.obtenerProveedor(universidad);
    const estudiante = await proveedor.buscarPorCodigo(codigo);
    if (!estudiante) {
      throw new NotFoundException(
        `No existe el registro ${codigo} en ${proveedor.universidad}`,
      );
    }
    return estudiante;
  }

  async validarInscripcion(universidad: string, codigo: string) {
    const proveedor = this.obtenerProveedor(universidad);
    const validacion = await proveedor.validarInscripcion(codigo);
    if (!validacion) {
      throw new NotFoundException(
        `No existe el registro ${codigo} en ${proveedor.universidad}`,
      );
    }
    return validacion;
  }

  async buscarPorDocumento(documento: string) {
    const consultas = await this.consultarTodas((proveedor) =>
      proveedor.buscarPorDocumento(documento),
    );
    this.asegurarDisponibilidad(consultas);
    const datos = consultas.flatMap((consulta) =>
      consulta.resultado.status === 'fulfilled' ? consulta.resultado.value : [],
    );
    return {
      documento,
      total: datos.length,
      fuentes: this.resumirFuentes(consultas),
      datos,
    };
  }

  async obtenerEstadisticas() {
    const consultas = await this.consultarTodas((proveedor) =>
      proveedor.obtenerEstadisticas(),
    );
    this.asegurarDisponibilidad(consultas);
    const porUniversidad: EstadisticaUniversidad[] = consultas.flatMap((consulta) =>
      consulta.resultado.status === 'fulfilled' ? [consulta.resultado.value] : [],
    );

    const total = porUniversidad.reduce((suma, item) => suma + item.total, 0);
    const sumaPonderada = porUniversidad.reduce(
      (suma, item) => suma + item.promedioGeneral * item.total,
      0,
    );

    return {
      global: {
        total,
        activos: porUniversidad.reduce((suma, item) => suma + item.activos, 0),
        inactivos: porUniversidad.reduce((suma, item) => suma + item.inactivos, 0),
        graduados: porUniversidad.reduce((suma, item) => suma + item.graduados, 0),
        promedioGeneral:
          total > 0 ? Math.round((sumaPonderada / total) * 100) / 100 : 0,
      },
      fuentes: this.resumirFuentes(consultas),
      porUniversidad,
    };
  }

  async verificarUniversidades() {
    const consultas = await this.consultarTodas(async (proveedor) => {
      const inicio = Date.now();
      await proveedor.obtenerEstadisticas();
      return Date.now() - inicio;
    });

    return consultas.map((consulta) =>
      consulta.resultado.status === 'fulfilled'
        ? {
            universidad: consulta.universidad,
            disponible: true,
            tiempoRespuestaMs: consulta.resultado.value,
          }
        : {
            universidad: consulta.universidad,
            disponible: false,
            error: this.mensajeError(consulta.resultado.reason),
          },
    );
  }

  private obtenerProveedor(universidad: string): UniversityProvider {
    const proveedor = this.proveedores.get(universidad.toUpperCase() as Universidad);
    if (!proveedor) {
      throw new BadRequestException(
        `Universidad no soportada. Use ${UNIVERSIDADES.join(', ')}`,
      );
    }
    return proveedor;
  }

  private async consultarTodas<T>(
    operacion: (proveedor: UniversityProvider) => Promise<T>,
  ): Promise<ConsultaUniversidad<T>[]> {
    const proveedores = [...this.proveedores.values()];
    const resultados = await Promise.allSettled(proveedores.map(operacion));
    return resultados.map((resultado, indice) => ({
      universidad: proveedores[indice].universidad,
      resultado,
    }));
  }

  private asegurarDisponibilidad<T>(consultas: ConsultaUniversidad<T>[]): void {
    const disponibles = consultas.filter(
      (consulta) => consulta.resultado.status === 'fulfilled',
    );
    if (disponibles.length === 0) {
      throw new ServiceUnavailableException(
        `Ninguna universidad está disponible: ${this.resumirFuentes(consultas)
          .map((fuente) => `${fuente.universidad} (${fuente.error ?? 'sin respuesta'})`)
          .join(', ')}`,
      );
    }
  }

  private resumirFuentes<T>(consultas: ConsultaUniversidad<T>[]) {
    return consultas.map((consulta) =>
      consulta.resultado.status === 'fulfilled'
        ? { universidad: consulta.universidad, disponible: true }
        : {
            universidad: consulta.universidad,
            disponible: false,
            error: this.mensajeError(consulta.resultado.reason),
          },
    );
  }

  private mensajeError(error: unknown): string {
    return error instanceof Error ? error.message : 'Error desconocido';
  }
}
