import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { IntegracionService } from './integracion.service';
import { UNIVERSIDADES } from './interfaces/estudiante-unificado.interface';

@ApiTags('integracion')
@Controller()
export class IntegracionController {
  constructor(private readonly integracionService: IntegracionService) {}

  @Get('universidades')
  @ApiOperation({ summary: 'Estado de conexión con cada universidad' })
  verificarUniversidades() {
    return this.integracionService.verificarUniversidades();
  }

  @Get('estadisticas')
  @ApiOperation({ summary: 'Estadísticas por universidad y globales' })
  obtenerEstadisticas() {
    return this.integracionService.obtenerEstadisticas();
  }

  @Get('estudiantes')
  @ApiOperation({ summary: 'Estudiantes de todas las universidades' })
  listarTodos() {
    return this.integracionService.listarTodos();
  }

  @Get('estudiantes/documento/:documento')
  @ApiOperation({ summary: 'Busca un documento en todas las universidades' })
  buscarPorDocumento(@Param('documento') documento: string) {
    return this.integracionService.buscarPorDocumento(documento);
  }

  @Get('estudiantes/:universidad')
  @ApiOperation({ summary: 'Estudiantes de una universidad' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  listarPorUniversidad(@Param('universidad') universidad: string) {
    return this.integracionService.listarPorUniversidad(universidad);
  }

  @Get('estudiantes/:universidad/:codigo')
  @ApiOperation({ summary: 'Estudiante por codRegistro y universidad' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  buscarPorCodigo(
    @Param('universidad') universidad: string,
    @Param('codigo') codigo: string,
  ) {
    return this.integracionService.buscarPorCodigo(universidad, codigo);
  }

  @Get('estudiantes/:universidad/:codigo/validacion')
  @ApiOperation({ summary: 'Valida la inscripción de un estudiante' })
  @ApiParam({ name: 'universidad', enum: UNIVERSIDADES })
  validarInscripcion(
    @Param('universidad') universidad: string,
    @Param('codigo') codigo: string,
  ) {
    return this.integracionService.validarInscripcion(universidad, codigo);
  }
}
