import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import type { UsuarioAutenticado } from './interfaces/usuario-autenticado.interface';
import { PasswordService } from './password.service';
import { UsuariosService } from './usuarios.service';

@Injectable()
export class AuthService {
  private readonly expiresIn: number;

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    config: ConfigService,
  ) {
    this.expiresIn = Number(config.get('JWT_EXPIRES_IN') ?? 3600);
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuariosService.findByEmailConPassword(dto.email);

    if (!usuario) {
      await this.passwordService.hash(dto.password);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const valido = await this.passwordService.verificar(
      dto.password,
      usuario.passwordHash,
    );
    if (!valido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!usuario.activo) {
      throw new UnauthorizedException('La cuenta está desactivada');
    }

    const payload: UsuarioAutenticado = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    await this.usuariosService.registrarAcceso(usuario.id);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.expiresIn,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  perfil(usuario: UsuarioAutenticado) {
    return this.usuariosService.findById(usuario.sub);
  }
}
