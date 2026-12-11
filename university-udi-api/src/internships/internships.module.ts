import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StudentsModule } from '../students/students.module';
import { InternshipApplication } from './entities/internship-application.entity';
import { InternshipsService } from './internships.service';
import { INTERNSHIPS_REPOSITORY } from './repositories/internship.repository.interface';
import { TypeOrmInternshipsRepository } from './repositories/typeorm-internships.repository';

@Module({
  imports: [TypeOrmModule.forFeature([InternshipApplication]), StudentsModule],
  providers: [
    InternshipsService,
    {
      provide: INTERNSHIPS_REPOSITORY,
      useClass: TypeOrmInternshipsRepository,
    },
  ],
})
export class InternshipsModule {}
