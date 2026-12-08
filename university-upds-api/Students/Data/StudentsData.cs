using UniversityUpds.Api.Students.Models;

namespace UniversityUpds.Api.Students.Data;

public static class StudentsData
{
    public static readonly List<Student> Students = CreateSeed()
        .Select((student, index) =>
        {
            student.StuId = index + 1;
            return student;
        })
        .ToList();

    public static List<Student> CreateSeed() =>
    [
        new Student
        {
            StuCodigo = "UPDS-2021-0001",
            StuNombres = "Lucía",
            StuApPaterno = "Fernández",
            StuApMaterno = "Rojas",
            StuCarrera = new Carrera { CarCodigo = "SIS", CarNombre = "Ingeniería de Sistemas" },
            StuSemestre = 6,
            StuPromedio = 82,
            StuCi = "7845123",
            StuCorreo = "lfernandez@upds.edu.bo",
            StuEstado = "A",
            StuFechaIngreso = new DateOnly(2021, 2, 15),
        },
        new Student
        {
            StuCodigo = "UPDS-2019-0042",
            StuNombres = "Diego",
            StuApPaterno = "Suárez",
            StuApMaterno = "Paz",
            StuCarrera = new Carrera { CarCodigo = "DER", CarNombre = "Derecho" },
            StuSemestre = 10,
            StuPromedio = 75,
            StuCi = "6532198",
            StuCorreo = "dsuarez@upds.edu.bo",
            StuEstado = "G",
            StuFechaIngreso = new DateOnly(2019, 8, 1),
        },
        new Student
        {
            StuCodigo = "UPDS-2022-0105",
            StuNombres = "Camila",
            StuApPaterno = "Méndez",
            StuApMaterno = "Vargas",
            StuCarrera = new Carrera { CarCodigo = "ADM", CarNombre = "Administración de Empresas" },
            StuSemestre = 3,
            StuPromedio = 68,
            StuCi = "9123456",
            StuCorreo = "cmendez@upds.edu.bo",
            StuEstado = "I",
            StuFechaIngreso = new DateOnly(2022, 2, 10),
        },
    ];
}
