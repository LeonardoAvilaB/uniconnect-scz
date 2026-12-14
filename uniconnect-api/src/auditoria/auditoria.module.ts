import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditoriaController } from './auditoria.controller';
import { AuditoriaMiddleware } from './auditoria.middleware';
import { AuditoriaService } from './auditoria.service';
import { AuditoriaEntity } from './entities/auditoria.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditoriaEntity])],
  controllers: [AuditoriaController],
  providers: [AuditoriaService, AuditoriaMiddleware],
  exports: [AuditoriaService],
})
export class AuditoriaModule {}
