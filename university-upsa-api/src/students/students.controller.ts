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

  // GET /api/students/document/:nationalId
  @Get('document/:nationalId')
  findByDocument(@Param('nationalId') nationalId: string) {
    return this.studentsService.findByDocument(nationalId);
  }

  // GET /api/students/validate/:studentId
  @Get('validate/:studentId')
  validateEnrollment(@Param('studentId') studentId: string) {
    return this.studentsService.validateEnrollment(studentId);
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

  // GET /api/students/semester/:semester
  @Get('semester/:semester')
  findBySemester(@Param('semester', ParseIntPipe) semester: number) {
    return this.studentsService.findBySemester(semester);
  }

  // GET /api/students/career/:program
  @Get('career/:program')
  findByCareer(@Param('program') program: string) {
    return this.studentsService.findByCareer(program);
  }

  // GET /api/students/average/:gpa  (promedio igual o superior)
  @Get('average/:gpa')
  findByMinAverage(@Param('gpa', ParseFloatPipe) gpa: number) {
    return this.studentsService.findByMinAverage(gpa);
  }

  // GET /api/students/:id  (siempre al final, para no capturar las rutas de arriba)
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.studentsService.findById(id);
  }
}
