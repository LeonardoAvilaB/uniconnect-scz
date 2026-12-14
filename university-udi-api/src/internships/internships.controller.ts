import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CreateInternshipDto } from './dto/create-internship.dto';
import { UpdateInternshipStatusDto } from './dto/update-internship-status.dto';
import { InternshipsService } from './internships.service';

@ApiTags('internships')
@Controller('internships')
export class InternshipsController {
  constructor(private readonly internshipsService: InternshipsService) {}

  @Get()
  findAll() {
    return this.internshipsService.findAll();
  }

  @Get('student/:matricula')
  findByMatricula(@Param('matricula') matricula: string) {
    return this.internshipsService.findByMatricula(matricula);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.internshipsService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateInternshipDto) {
    return this.internshipsService.create(dto);
  }

  @Patch(':id/status')
  changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInternshipStatusDto,
  ) {
    return this.internshipsService.changeStatus(id, dto.estado);
  }
}
