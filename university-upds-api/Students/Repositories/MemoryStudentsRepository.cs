using System.Globalization;
using System.Text;
using UniversityUpds.Api.Students.Data;
using UniversityUpds.Api.Students.Models;

namespace UniversityUpds.Api.Students.Repositories;

public class MemoryStudentsRepository : IStudentsRepository
{
    private readonly List<Student> _students = StudentsData.Students;

    public Task<List<Student>> FindAllAsync() =>
        Task.FromResult(_students.ToList());

    public Task<Student?> FindByIdAsync(int id) =>
        Task.FromResult(_students.FirstOrDefault(s => s.StuId == id));

    public Task<List<Student>> FindByDocumentAsync(string ci) =>
        Task.FromResult(_students.Where(s => s.StuCi == ci).ToList());

    public Task<Student?> FindByEnrollmentAsync(string codigo) =>
        Task.FromResult(_students.FirstOrDefault(s => s.StuCodigo == codigo));

    public Task<Student?> FindByEmailAsync(string correo) =>
        Task.FromResult(_students.FirstOrDefault(s => s.StuCorreo == correo));

    public Task<List<Student>> FindActiveAsync() =>
        Task.FromResult(_students.Where(s => s.StuEstado == "A").ToList());

    public Task<List<Student>> FindByStatusAsync(string estado) =>
        Task.FromResult(_students.Where(s => s.StuEstado == estado).ToList());

    public Task<List<Student>> FindBySemesterAsync(int semestre) =>
        Task.FromResult(_students.Where(s => s.StuSemestre == semestre).ToList());

    public Task<List<Student>> FindByCareerAsync(string carrera)
    {
        var texto = Normalizar(carrera);
        return Task.FromResult(_students
            .Where(s => Normalizar(s.StuCarrera.CarNombre).Contains(texto))
            .ToList());
    }

    public Task<List<Student>> FindGraduatedAsync() =>
        Task.FromResult(_students.Where(s => s.StuEstado == "G").ToList());

    public Task<List<Student>> FindByMinAverageAsync(decimal promedio) =>
        Task.FromResult(_students.Where(s => s.StuPromedio >= promedio).ToList());

    public Task<AcademicStatistics> GetStatisticsAsync()
    {
        var total = _students.Count;
        var promedio = total == 0 ? 0 : _students.Average(s => s.StuPromedio);

        var porCarrera = _students
            .GroupBy(s => s.StuCarrera.CarNombre)
            .ToDictionary(g => g.Key, g => g.Count());

        return Task.FromResult(new AcademicStatistics(
            total,
            _students.Count(s => s.StuEstado == "A"),
            _students.Count(s => s.StuEstado == "I"),
            _students.Count(s => s.StuEstado == "G"),
            Math.Round(promedio, 2),
            porCarrera));
    }

    public Task<Student> CreateAsync(Student student)
    {
        student.StuId = _students.Count == 0 ? 1 : _students.Max(s => s.StuId) + 1;
        _students.Add(student);
        return Task.FromResult(student);
    }

    public Task<Student?> UpdateAsync(Student student)
    {
        var indice = _students.FindIndex(s => s.StuId == student.StuId);
        if (indice < 0)
        {
            return Task.FromResult<Student?>(null);
        }

        _students[indice] = student;
        return Task.FromResult<Student?>(student);
    }

    private static string Normalizar(string valor)
    {
        var descompuesto = valor.ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var resultado = new StringBuilder();
        foreach (var caracter in descompuesto)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(caracter) != UnicodeCategory.NonSpacingMark)
            {
                resultado.Append(caracter);
            }
        }
        return resultado.ToString().Normalize(NormalizationForm.FormC);
    }
}
