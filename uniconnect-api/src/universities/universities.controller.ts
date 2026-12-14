import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { UniversitiesService } from './universities.service';
import { UNIVERSIDADES } from './interfaces/academic-record.interface';

@ApiTags('universities')
@Controller()
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  @Get('universidades')
  @ApiOperation({ summary: 'Estado de conexión con cada universidad' })
  verificarUniversidades() {
    return this.universitiesService.verificarUniversidades();
  }

  @Get('estadisticas')
  @ApiOperation({ summary: 'Estadísticas por universidad y globales' })
  obtenerEstadisticas() {
    return this.universitiesService.obtenerEstadisticas();
  }

  @Get('estudiantes')
  @ApiOperation({ summary: 'Estudiantes de todas las universidades' })
  listarTodos() {
    return this.universitiesService.listarTodos();
  }

  @Get('estudiantes/documento/:documento')
  @ApiOperation({ summary: 'Busca un documento en todas las universidades' })
  buscarPorDocumento(@Param('documento') documento: string) {
    return this.universitiesService.buscarPorDocumento(documento);
  }

  @Get('estudiantes/:universidad')
  @ApiOperation({ summary: 'Estudiantes de una universidad' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  listarPorUniversidad(@Param('universidad') universidad: string) {
    return this.universitiesService.listarPorUniversidad(universidad);
  }

  @Get('estudiantes/:universidad/:codigo')
  @ApiOperation({ summary: 'Estudiante por codRegistro y universidad' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  buscarPorCodigo(
    @Param('universidad') universidad: string,
    @Param('codigo') codigo: string,
  ) {
    return this.universitiesService.buscarPorCodigo(universidad, codigo);
  }

  @Get('estudiantes/:universidad/:codigo/validacion')
  @ApiOperation({ summary: 'Valida la inscripción de un estudiante' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  validarInscripcion(
    @Param('universidad') universidad: string,
    @Param('codigo') codigo: string,
  ) {
    return this.universitiesService.validarInscripcion(universidad, codigo);
  }
}
