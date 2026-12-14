import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FiltroAuditoriaDto } from './dto/filtro-auditoria.dto';
import { AuditoriaEntity } from './entities/auditoria.entity';

export type RegistroAuditoria = Omit<AuditoriaEntity, 'id' | 'fecha'>;

@Injectable()
export class AuditoriaService {
  private readonly logger = new Logger(AuditoriaService.name);

  constructor(
    @InjectRepository(AuditoriaEntity)
    private readonly auditoria: Repository<AuditoriaEntity>,
  ) {}

  async registrar(registro: RegistroAuditoria) {
    try {
      await this.auditoria.insert(registro);
    } catch (error) {
      this.logger.error(
        `No se pudo guardar la auditoría de ${registro.metodo} ${registro.ruta}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  async listar(filtro: FiltroAuditoriaDto) {
    const pagina = filtro.pagina ?? 1;
    const limite = filtro.limite ?? 20;

    const consulta = this.auditoria
      .createQueryBuilder('registro')
      .orderBy('registro.fecha', 'DESC')
      .addOrderBy('registro.id', 'DESC')
      .skip((pagina - 1) * limite)
      .take(limite);

    if (filtro.email) {
      consulta.andWhere('registro.email = :email', {
        email: filtro.email.toLowerCase(),
      });
    }
    if (filtro.metodo) {
      consulta.andWhere('registro.metodo = :metodo', { metodo: filtro.metodo });
    }
    if (filtro.statusCode) {
      consulta.andWhere('registro.statusCode = :statusCode', {
        statusCode: filtro.statusCode,
      });
    }
    if (filtro.desde) {
      consulta.andWhere('registro.fecha >= :desde', { desde: filtro.desde });
    }
    if (filtro.hasta) {
      consulta.andWhere('registro.fecha < :hasta', {
        hasta: this.finDeRango(filtro.hasta),
      });
    }

    const [datos, total] = await consulta.getManyAndCount();
    return { total, pagina, limite, datos };
  }

  private finDeRango(hasta: string): Date {
    const fecha = new Date(hasta);
    if (/^\d{4}-\d{2}-\d{2}$/.test(hasta)) {
      fecha.setUTCDate(fecha.getUTCDate() + 1);
    }
    return fecha;
  }
}
