import { Injectable, NotFoundException } from '@nestjs/common';
import type { Student } from './interfaces/student.interface';
import { STUDENTS } from './data/student.data';

@Injectable()
export class StudentsService {
  private readonly students: Student[] = STUDENTS;

  findAll(): Student[] {
    return this.students;
  }

  // En la UPSA el identificador es texto ('S-10045'), no un número
  findById(id: string): Student {
    const student = this.students.find((item) => item.student_id === id);
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }

  findByDocument(nationalId: string): Student[] {
    return this.students.filter((item) => item.national_id === nationalId);
  }

  findActive(): Student[] {
    return this.students.filter((item) => item.is_active);
  }

  validateEnrollment(studentId: string) {
    const student = this.students.find((item) => item.student_id === studentId);
    if (!student) {
      throw new NotFoundException('Enrollment not found');
    }
    return {
      student_id: student.student_id,
      is_active: student.is_active,
      is_graduated: student.is_graduated,
      valid: student.is_active,
    };
  }

  findBySemester(semester: number): Student[] {
    return this.students.filter((item) => item.current_semester === semester);
  }

  // Compara sin importar mayúsculas ni tildes ("sistemas" = "Sistemas")
  findByCareer(program: string): Student[] {
    return this.students.filter((item) =>
      item.program.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .includes(program.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
    );
  }

  findGraduated(): Student[] {
    return this.students.filter((item) => item.is_graduated);
  }

  findByMinAverage(gpa: number): Student[] {
    return this.students.filter((item) => item.gpa >= gpa);
  }

  getStatistics() {
    const total = this.students.length;
    const averageGpa =
      total === 0
        ? 0
        : this.students.reduce((sum, item) => sum + item.gpa, 0) / total;

    const byProgram: Record<string, number> = {};
    for (const item of this.students) {
      byProgram[item.program] = (byProgram[item.program] ?? 0) + 1;
    }

    return {
      total_students: total,
      active: this.students.filter((item) => item.is_active).length,
      inactive: this.students.filter((item) => !item.is_active && !item.is_graduated).length,
      graduated: this.students.filter((item) => item.is_graduated).length,
      average_gpa: Number(averageGpa.toFixed(2)), // escala 0 - 4
      students_by_program: byProgram,
    };
  }
}
