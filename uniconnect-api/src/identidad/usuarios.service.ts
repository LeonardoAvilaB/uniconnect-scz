import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UsuarioEntity } from './entities/usuario.entity';
import type { UsuarioAutenticado } from './interfaces/usuario-autenticado.interface';
import { PasswordService } from './password.service';

@Injectable()
export class UsuariosService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarios: Repository<UsuarioEntity>,
    private readonly passwordService: PasswordService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    if ((await this.usuarios.count()) > 0) {
      return;
    }

    const admin = await this.create({
      nombre: this.config.get<string>('ADMIN_NOMBRE') ?? 'Administrador',
      email: this.config.getOrThrow<string>('ADMIN_EMAIL'),
      password: this.config.getOrThrow<string>('ADMIN_PASSWORD'),
      rol: 'ADMIN',
    });
    this.logger.log(`Usuario ADMIN inicial creado: ${admin.email}`);
  }

  findAll() {
    return this.usuarios.find({ order: { creadoEn: 'ASC' } });
  }

  async findById(id: string) {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuario;
  }

  findByEmailConPassword(email: string) {
    return this.usuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.passwordHash')
      .where('usuario.email = :email', { email: this.normalizarEmail(email) })
      .getOne();
  }

  async create(dto: CreateUsuarioDto) {
    const email = this.normalizarEmail(dto.email);
    if (await this.usuarios.existsBy({ email })) {
      throw new ConflictException(`Ya existe un usuario con el email ${email}`);
    }

    const usuario = await this.usuarios.save(
      this.usuarios.create({
        nombre: dto.nombre.trim(),
        email,
        passwordHash: await this.passwordService.hash(dto.password),
        rol: dto.rol ?? 'CONSULTA',
      }),
    );
    return this.findById(usuario.id);
  }

  async changeStatus(id: string, activo: boolean, actual: UsuarioAutenticado) {
    if (id === actual.sub && !activo) {
      throw new BadRequestException('No puede desactivar su propia cuenta');
    }

    const usuario = await this.findById(id);
    if (usuario.activo === activo) {
      throw new BadRequestException(
        `El usuario ya se encuentra ${activo ? 'activo' : 'inactivo'}`,
      );
    }

    await this.usuarios.update(id, { activo });
    return this.findById(id);
  }

  async registrarAcceso(id: string) {
    await this.usuarios.update(id, { ultimoAcceso: new Date() });
  }

  private normalizarEmail(email: string) {
    return email.trim().toLowerCase();
  }
}
