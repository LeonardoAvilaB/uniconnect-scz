import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InternshipApplication } from './entities/internship-application.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InternshipApplication])],
})
export class InternshipsModule {}
