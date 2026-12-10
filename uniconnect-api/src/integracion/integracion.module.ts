import { Module } from '@nestjs/common';
import { UdiAdapter } from './adapters/udi.adapter';
import { UpdsAdapter } from './adapters/upds.adapter';
import { UpsaAdapter } from './adapters/upsa.adapter';
import { HttpUniversidadClient } from './http/http-universidad.client';
import { IntegracionController } from './integracion.controller';
import { IntegracionService } from './integracion.service';
import { PROVEEDORES_UNIVERSITARIOS } from './interfaces/proveedor-universitario.interface';

@Module({
  controllers: [IntegracionController],
  providers: [
    HttpUniversidadClient,
    UdiAdapter,
    UpdsAdapter,
    UpsaAdapter,
    {
      provide: PROVEEDORES_UNIVERSITARIOS,
      useFactory: (udi: UdiAdapter, upds: UpdsAdapter, upsa: UpsaAdapter) => [
        udi,
        upds,
        upsa,
      ],
      inject: [UdiAdapter, UpdsAdapter, UpsaAdapter],
    },
    IntegracionService,
  ],
})
export class IntegracionModule {}
