using UniversityUpds.Api.Students.Models;

namespace UniversityUpds.Api.Students.Repositories;

public interface IStudentsRepository
{
    Task<List<Student>> FindAllAsync();
    Task<Student?> FindByIdAsync(int id);
    Task<List<Student>> FindByDocumentAsync(string ci);
    Task<Student?> FindByEnrollmentAsync(string codigo);
    Task<Student?> FindByEmailAsync(string correo);
    Task<List<Student>> FindActiveAsync();
    Task<List<Student>> FindByStatusAsync(string estado);
    Task<List<Student>> FindBySemesterAsync(int semestre);
    Task<List<Student>> FindByCareerAsync(string carrera);
    Task<List<Student>> FindGraduatedAsync();
    Task<List<Student>> FindByMinAverageAsync(decimal promedio);
    Task<AcademicStatistics> GetStatisticsAsync();
    Task<Student> CreateAsync(Student student);
    Task<Student?> UpdateAsync(Student student);
}
