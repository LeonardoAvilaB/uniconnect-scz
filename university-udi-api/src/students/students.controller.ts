import {
  Body,
  Controller, // Define un controlador HTTP
  Delete,
  Get, //Define una ruta para solicitudes GET
  Param, // Permite extraer parámetros de la ruta
  ParseFloatPipe, // Valida y transforma un parámetro de ruta a un número decimal
  ParseIntPipe, // Valida y transforma un parámetro de ruta a un número entero
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PatchStudentDto } from './dto/patch-student.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { UpdateSemesterDto } from './dto/update-semester.dto';

@ApiTags('students')
@Controller('students') // Permite recibir solicitudes HTTP en la ruta /students
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  findAll() {
    return this.studentsService.FindAll();
  }

  @Get('active')
  findActive() {
    return this.studentsService.FindActive();
  }

  @Get('status/:estado')
  findByStatus(@Param('estado') estado: string) {
    return this.studentsService.findByStatus(estado);
  }

  @Get('document/:documento')
  findByDocument(@Param('documento') documento: string) {
    return this.studentsService.FindByDocument(documento);
  }

  @Get('validate/:matricula')
  ValidateEnrollment(@Param('matricula') matricula: string) {
    return this.studentsService.ValidateEnrollment(matricula);
  }

  @Get('graduated')
  findGraduated() {
    return this.studentsService.findGraduated();
  }

  @Get('statistics')
  getStatistics() {
    return this.studentsService.getStatistics();
  }

  @Get('semester/:semestre')
  findBySemester(@Param('semestre', ParseIntPipe) semestre: number) {
    return this.studentsService.findBySemester(semestre);
  }

  @Get('career/:carrera')
  findByCareer(@Param('carrera') carrera: string) {
    return this.studentsService.findByCareer(carrera);
  }

  @Get('average/:promedio')
  findByMinAverage(@Param('promedio', ParseFloatPipe) promedio: number) {
    return this.studentsService.findByMinAverage(promedio);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.FindById(id);
  }

  @Post()
  create(@Body() dto: CreateStudentDto) {
    return this.studentsService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStudentDto) {
    return this.studentsService.update(id, dto);
  }

  @Patch(':id/status')
  changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.studentsService.changeStatus(id, dto.estado);
  }

  @Patch(':id/semester')
  updateSemester(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSemesterDto,
  ) {
    return this.studentsService.updateSemester(id, dto.semestre);
  }

  @Patch(':id')
  patch(@Param('id', ParseIntPipe) id: number, @Body() dto: PatchStudentDto) {
    return this.studentsService.patch(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.remove(id);
  }
}
