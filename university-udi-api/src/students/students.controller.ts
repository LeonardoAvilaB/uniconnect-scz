import { 
  Controller, // Define un controlador HTTP
  Get, //Define una ruta para solicitudes GET
  Param, // Permite extraer parámetros de la ruta
  ParseFloatPipe, // Valida y transforma un parámetro de ruta a un número decimal
  ParseIntPipe // Valida y transforma un parámetro de ruta a un número entero
} from '@nestjs/common'; 
import { StudentsService } from './students.service';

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

  @Get('document/:documento')
  findByDocument(@Param('documento') documento: string) {
    return this.studentsService.FindByDocument(documento);
  }

  @Get('validate/:matricula')
  ValidateEnrollment(@Param('matricula') matricula: string) {
    return this.studentsService.ValidateEnrollment(matricula);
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

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.FindById(id);
  }
}
