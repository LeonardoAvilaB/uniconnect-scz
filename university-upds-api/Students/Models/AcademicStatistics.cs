namespace UniversityUpds.Api.Students.Models;

public record AcademicStatistics(
    int StuTotal,
    int StuActivos,
    int StuInactivos,
    int StuGraduados,
    decimal StuPromedioGeneral,
    Dictionary<string, int> StuPorCarrera);
