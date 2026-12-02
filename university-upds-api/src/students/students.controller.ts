import {
  Controller,
  Get,
  Param,
  ParseFloatPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students') // → /api/students
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  // GET /api/students
  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  // GET /api/students/active
  @Get('active')
  findActive() {
    return this.studentsService.findActive();
  }

  // GET /api/students/document/:ci
  @Get('document/:ci')
  findByDocument(@Param('ci') ci: string) {
    return this.studentsService.findByDocument(ci);
  }

  // GET /api/students/validate/:codigo
  @Get('validate/:codigo')
  validateEnrollment(@Param('codigo') codigo: string) {
    return this.studentsService.validateEnrollment(codigo);
  }

  // GET /api/students/graduated
  @Get('graduated')
  findGraduated() {
    return this.studentsService.findGraduated();
  }

  // GET /api/students/statistics
  @Get('statistics')
  getStatistics() {
    return this.studentsService.getStatistics();
  }

  // GET /api/students/semester/:semestre
  @Get('semester/:semestre')
  findBySemester(@Param('semestre', ParseIntPipe) semestre: number) {
    return this.studentsService.findBySemester(semestre);
  }

  // GET /api/students/career/:carrera
  @Get('career/:carrera')
  findByCareer(@Param('carrera') carrera: string) {
    return this.studentsService.findByCareer(carrera);
  }

  // GET /api/students/average/:promedio  (promedio igual o superior)
  @Get('average/:promedio')
  findByMinAverage(@Param('promedio', ParseFloatPipe) promedio: number) {
    return this.studentsService.findByMinAverage(promedio);
  }

  // GET /api/students/:id  (siempre al final, para no capturar las rutas de arriba)
  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findById(id);
  }
}
