import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { UsuarioActual } from '../common/decorators/usuario-actual.decorator';
import { ChangeUsuarioStatusDto } from './dto/change-usuario-status.dto';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import type { UsuarioAutenticado } from './interfaces/usuario-autenticado.interface';
import { UsuariosService } from './usuarios.service';

@ApiTags('usuarios')
@Roles('ADMIN')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista los usuarios (solo ADMIN)' })
  findAll() {
    return this.usuariosService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Crea un usuario (solo ADMIN)' })
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.create(dto);
  }

  @Patch(':id/estado')
  @ApiOperation({ summary: 'Activa o desactiva un usuario (solo ADMIN)' })
  changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeUsuarioStatusDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.usuariosService.changeStatus(id, dto.activo, usuario);
  }
}
