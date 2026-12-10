using UniversityUpds.Api.Common;
using UniversityUpds.Api.Students.Dtos;
using UniversityUpds.Api.Students.Models;
using UniversityUpds.Api.Students.Repositories;

namespace UniversityUpds.Api.Students.Services;

public class StudentsService(IStudentsRepository repository)
{
    private static readonly Dictionary<string, string> NombresEstado = new()
    {
        ["A"] = "ACTIVO",
        ["I"] = "INACTIVO",
        ["G"] = "GRADUADO",
    };

    public Task<List<Student>> FindAllAsync() => repository.FindAllAsync();

    public async Task<Student> FindByIdAsync(int id) =>
        await repository.FindByIdAsync(id)
        ?? throw new NotFoundException("Estudiante no encontrado");

    public Task<List<Student>> FindByDocumentAsync(string ci) => repository.FindByDocumentAsync(ci);

    public Task<List<Student>> FindActiveAsync() => repository.FindActiveAsync();

    public Task<List<Student>> FindByStatusAsync(string estado)
    {
        var valor = estado.Trim().ToUpperInvariant();
        if (!NombresEstado.ContainsKey(valor))
        {
            throw new BadRequestException("El estado debe ser A, I o G");
        }
        return repository.FindByStatusAsync(valor);
    }

    public async Task<object> ValidateEnrollmentAsync(string codigo)
    {
        var student = await repository.FindByEnrollmentAsync(codigo)
            ?? throw new NotFoundException("Código de estudiante no encontrado");

        return new
        {
            stuCodigo = student.StuCodigo,
            stuEstado = student.StuEstado,
            stuValido = student.StuEstado == "A",
        };
    }

    public Task<List<Student>> FindBySemesterAsync(int semestre)
    {
        if (semestre < 1 || semestre > 10)
        {
            throw new BadRequestException("El semestre debe estar entre 1 y 10");
        }
        return repository.FindBySemesterAsync(semestre);
    }

    public async Task<List<Student>> FindByCareerAsync(string carrera)
    {
        var texto = carrera.Trim();
        if (texto.Length < 3)
        {
            throw new BadRequestException("La carrera debe tener al menos 3 caracteres");
        }

        var resultado = await repository.FindByCareerAsync(texto);
        if (resultado.Count == 0)
        {
            throw new NotFoundException($"No se encontraron estudiantes en la carrera \"{texto}\"");
        }
        return resultado;
    }

    public Task<List<Student>> FindGraduatedAsync() => repository.FindGraduatedAsync();

    public Task<List<Student>> FindByMinAverageAsync(decimal promedio)
    {
        if (promedio < 0 || promedio > 100)
        {
            throw new BadRequestException("El promedio debe estar entre 0 y 100");
        }
        return repository.FindByMinAverageAsync(promedio);
    }

    public Task<AcademicStatistics> GetStatisticsAsync() => repository.GetStatisticsAsync();

    public async Task<Student> CreateAsync(CreateStudentRequest request)
    {
        await EnsureUniqueAsync(request.StuCodigo, request.StuCi, request.StuCorreo, null);

        var student = new Student
        {
            StuCodigo = request.StuCodigo!,
            StuNombres = request.StuNombres!,
            StuApPaterno = request.StuApPaterno!,
            StuApMaterno = request.StuApMaterno!,
            StuCarrera = new Carrera
            {
                CarCodigo = request.StuCarrera!.CarCodigo!,
                CarNombre = request.StuCarrera.CarNombre!,
            },
            StuSemestre = request.StuSemestre!.Value,
            StuPromedio = request.StuPromedio!.Value,
            StuCi = request.StuCi!,
            StuCorreo = request.StuCorreo!,
            StuEstado = request.StuEstado ?? "A",
            StuFechaIngreso = request.StuFechaIngreso!.Value,
        };

        return await repository.CreateAsync(student);
    }

    public async Task<Student> UpdateAsync(int id, UpdateStudentRequest request)
    {
        var student = await FindByIdAsync(id);
        await EnsureUniqueAsync(null, request.StuCi, request.StuCorreo, id);

        student.StuNombres = request.StuNombres!;
        student.StuApPaterno = request.StuApPaterno!;
        student.StuApMaterno = request.StuApMaterno!;
        student.StuCarrera = new Carrera
        {
            CarCodigo = request.StuCarrera!.CarCodigo!,
            CarNombre = request.StuCarrera.CarNombre!,
        };
        student.StuSemestre = request.StuSemestre!.Value;
        student.StuPromedio = request.StuPromedio!.Value;
        student.StuCi = request.StuCi!;
        student.StuCorreo = request.StuCorreo!;
        student.StuFechaIngreso = request.StuFechaIngreso!.Value;

        return await SaveAsync(student);
    }

    public async Task<Student> PatchAsync(int id, PatchStudentRequest request)
    {
        if (request.IsEmpty())
        {
            throw new BadRequestException("Debe enviar al menos un campo para actualizar");
        }

        var student = await FindByIdAsync(id);
        await EnsureUniqueAsync(null, request.StuCi, request.StuCorreo, id);

        if (request.StuNombres is not null) student.StuNombres = request.StuNombres;
        if (request.StuApPaterno is not null) student.StuApPaterno = request.StuApPaterno;
        if (request.StuApMaterno is not null) student.StuApMaterno = request.StuApMaterno;
        if (request.StuCarrera is not null)
        {
            student.StuCarrera = new Carrera
            {
                CarCodigo = request.StuCarrera.CarCodigo!,
                CarNombre = request.StuCarrera.CarNombre!,
            };
        }
        if (request.StuSemestre is not null) student.StuSemestre = request.StuSemestre.Value;
        if (request.StuPromedio is not null) student.StuPromedio = request.StuPromedio.Value;
        if (request.StuCi is not null) student.StuCi = request.StuCi;
        if (request.StuCorreo is not null) student.StuCorreo = request.StuCorreo;
        if (request.StuFechaIngreso is not null) student.StuFechaIngreso = request.StuFechaIngreso.Value;

        return await SaveAsync(student);
    }

    public async Task<Student> ChangeStatusAsync(int id, string estado)
    {
        var student = await FindByIdAsync(id);
        ValidateTransition(student.StuEstado, estado);
        student.StuEstado = estado;
        return await SaveAsync(student);
    }

    public async Task<Student> UpdateSemesterAsync(int id, int semestre)
    {
        var student = await FindByIdAsync(id);
        if (student.StuEstado != "A")
        {
            throw new BadRequestException($"No se puede cambiar el semestre de un estudiante {NombresEstado[student.StuEstado]}");
        }
        if (student.StuSemestre == semestre)
        {
            throw new BadRequestException($"El estudiante ya se encuentra en el semestre {semestre}");
        }
        student.StuSemestre = semestre;
        return await SaveAsync(student);
    }

    public async Task<object> RemoveAsync(int id)
    {
        var student = await ChangeStatusAsync(id, "I");
        return new
        {
            message = "Estudiante dado de baja (estado I - INACTIVO)",
            student,
        };
    }

    private async Task<Student> SaveAsync(Student student) =>
        await repository.UpdateAsync(student)
        ?? throw new NotFoundException("Estudiante no encontrado");

    private static void ValidateTransition(string actual, string nuevo)
    {
        if (actual == nuevo)
        {
            throw new BadRequestException($"El estudiante ya se encuentra en estado {nuevo} - {NombresEstado[nuevo]}");
        }
        if (actual == "G")
        {
            throw new BadRequestException("Un estudiante GRADUADO no puede cambiar de estado");
        }
        if (actual == "I" && nuevo == "G")
        {
            throw new BadRequestException("Un estudiante INACTIVO no puede graduarse; primero debe reactivarse");
        }
    }

    private async Task EnsureUniqueAsync(string? codigo, string? ci, string? correo, int? excluirId)
    {
        if (codigo is not null)
        {
            var existente = await repository.FindByEnrollmentAsync(codigo);
            if (existente is not null && existente.StuId != excluirId)
            {
                throw new ConflictException($"Ya existe un estudiante con el código {codigo}");
            }
        }

        if (ci is not null)
        {
            var existentes = await repository.FindByDocumentAsync(ci);
            if (existentes.Any(s => s.StuId != excluirId))
            {
                throw new ConflictException($"Ya existe un estudiante con el CI {ci}");
            }
        }

        if (correo is not null)
        {
            var existente = await repository.FindByEmailAsync(correo);
            if (existente is not null && existente.StuId != excluirId)
            {
                throw new ConflictException($"Ya existe un estudiante con el correo {correo}");
            }
        }
    }
}
