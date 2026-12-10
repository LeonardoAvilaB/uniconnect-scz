import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IntegracionModule } from './integracion/integracion.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), IntegracionModule],
})
export class AppModule {}
