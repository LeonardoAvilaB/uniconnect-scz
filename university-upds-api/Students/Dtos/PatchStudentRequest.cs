using System.ComponentModel.DataAnnotations;

namespace UniversityUpds.Api.Students.Dtos;

public class PatchStudentRequest
{
    [StringLength(100, MinimumLength = 1, ErrorMessage = "Los nombres deben tener entre 1 y 100 caracteres")]
    public string? StuNombres { get; set; }

    [StringLength(60, MinimumLength = 1, ErrorMessage = "El apellido paterno debe tener entre 1 y 60 caracteres")]
    public string? StuApPaterno { get; set; }

    [StringLength(60, MinimumLength = 1, ErrorMessage = "El apellido materno debe tener entre 1 y 60 caracteres")]
    public string? StuApMaterno { get; set; }

    public CarreraRequest? StuCarrera { get; set; }

    [Range(1, 10, ErrorMessage = "El semestre debe estar entre 1 y 10")]
    public int? StuSemestre { get; set; }

    [Range(0.0, 100.0, ErrorMessage = "El promedio debe estar entre 0 y 100")]
    public decimal? StuPromedio { get; set; }

    [RegularExpression(@"^\d{5,15}$", ErrorMessage = "El CI debe tener entre 5 y 15 dígitos")]
    public string? StuCi { get; set; }

    [EmailAddress(ErrorMessage = "El correo no tiene un formato válido")]
    [StringLength(120, ErrorMessage = "El correo no puede superar 120 caracteres")]
    public string? StuCorreo { get; set; }

    public DateOnly? StuFechaIngreso { get; set; }

    public bool IsEmpty() =>
        StuNombres is null && StuApPaterno is null && StuApMaterno is null &&
        StuCarrera is null && StuSemestre is null && StuPromedio is null &&
        StuCi is null && StuCorreo is null && StuFechaIngreso is null;
}
