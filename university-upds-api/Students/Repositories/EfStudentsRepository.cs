using Microsoft.EntityFrameworkCore;
using UniversityUpds.Api.Students.Data;
using UniversityUpds.Api.Students.Models;

namespace UniversityUpds.Api.Students.Repositories;

public class EfStudentsRepository(UpdsDbContext context) : IStudentsRepository
{
    private const string AccentInsensitiveCollation = "Latin1_General_CI_AI";

    public Task<List<Student>> FindAllAsync() =>
        context.Estudiantes.AsNoTracking().OrderBy(s => s.StuId).ToListAsync();

    public Task<Student?> FindByIdAsync(int id) =>
        context.Estudiantes.AsNoTracking().FirstOrDefaultAsync(s => s.StuId == id);

    public Task<List<Student>> FindByDocumentAsync(string ci) =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuCi == ci).ToListAsync();

    public Task<Student?> FindByEnrollmentAsync(string codigo) =>
        context.Estudiantes.AsNoTracking().FirstOrDefaultAsync(s => s.StuCodigo == codigo);

    public Task<Student?> FindByEmailAsync(string correo) =>
        context.Estudiantes.AsNoTracking().FirstOrDefaultAsync(s => s.StuCorreo == correo);

    public Task<List<Student>> FindActiveAsync() =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuEstado == "A").ToListAsync();

    public Task<List<Student>> FindByStatusAsync(string estado) =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuEstado == estado).ToListAsync();

    public Task<List<Student>> FindBySemesterAsync(int semestre) =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuSemestre == semestre).ToListAsync();

    public Task<List<Student>> FindByCareerAsync(string carrera) =>
        context.Estudiantes.AsNoTracking()
            .Where(s => EF.Functions.Like(
                EF.Functions.Collate(s.StuCarrera.CarNombre, AccentInsensitiveCollation),
                $"%{carrera}%"))
            .ToListAsync();

    public Task<List<Student>> FindGraduatedAsync() =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuEstado == "G").ToListAsync();

    public Task<List<Student>> FindByMinAverageAsync(decimal promedio) =>
        context.Estudiantes.AsNoTracking().Where(s => s.StuPromedio >= promedio).ToListAsync();

    public async Task<AcademicStatistics> GetStatisticsAsync()
    {
        var total = await context.Estudiantes.CountAsync();
        var activos = await context.Estudiantes.CountAsync(s => s.StuEstado == "A");
        var inactivos = await context.Estudiantes.CountAsync(s => s.StuEstado == "I");
        var graduados = await context.Estudiantes.CountAsync(s => s.StuEstado == "G");
        var promedio = await context.Estudiantes.AverageAsync(s => (decimal?)s.StuPromedio) ?? 0;

        var porCarrera = await context.Estudiantes
            .GroupBy(s => s.StuCarrera.CarNombre)
            .Select(g => new { Carrera = g.Key, Cantidad = g.Count() })
            .ToDictionaryAsync(x => x.Carrera, x => x.Cantidad);

        return new AcademicStatistics(
            total,
            activos,
            inactivos,
            graduados,
            Math.Round(promedio, 2),
            porCarrera);
    }

    public async Task<Student> CreateAsync(Student student)
    {
        context.Estudiantes.Add(student);
        await context.SaveChangesAsync();
        return student;
    }

    public async Task<Student?> UpdateAsync(Student student)
    {
        var existe = await context.Estudiantes.AnyAsync(s => s.StuId == student.StuId);
        if (!existe)
        {
            return null;
        }

        context.Estudiantes.Update(student);
        await context.SaveChangesAsync();
        return student;
    }
}
