import { Module } from '@nestjs/common';
import { UniversityAAdapter } from './adapters/university-a-adapter';
import { UniversityBAdapter } from './adapters/university-b-adapter';
import { UniversityCAdapter } from './adapters/university-c-adapter';
import { HttpUniversidadClient } from './http/http-universidad.client';
import { UniversitiesController } from './universities.controller';
import { UniversitiesService } from './universities.service';
import { UNIVERSITY_PROVIDERS } from './interfaces/university-provider.interface';

@Module({
  controllers: [UniversitiesController],
  providers: [
    HttpUniversidadClient,
    UniversityAAdapter,
    UniversityBAdapter,
    UniversityCAdapter,
    {
      provide: UNIVERSITY_PROVIDERS,
      useFactory: (udi: UniversityAAdapter, upds: UniversityBAdapter, upsa: UniversityCAdapter) => [
        udi,
        upds,
        upsa,
      ],
      inject: [UniversityAAdapter, UniversityBAdapter, UniversityCAdapter],
    },
    UniversitiesService,
  ],
})
export class UniversitiesModule {}
