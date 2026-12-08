using System.ComponentModel.DataAnnotations;

namespace UniversityUpds.Api.Students.Dtos;

public class CreateStudentRequest
{
    [Required(ErrorMessage = "El código es obligatorio")]
    [RegularExpression(@"^UPDS-\d{4}-\d{4}$", ErrorMessage = "El código debe tener el formato UPDS-AAAA-NNNN")]
    public string? StuCodigo { get; set; }

    [Required(ErrorMessage = "Los nombres son obligatorios")]
    [StringLength(100, ErrorMessage = "Los nombres no pueden superar 100 caracteres")]
    public string? StuNombres { get; set; }

    [Required(ErrorMessage = "El apellido paterno es obligatorio")]
    [StringLength(60, ErrorMessage = "El apellido paterno no puede superar 60 caracteres")]
    public string? StuApPaterno { get; set; }

    [Required(ErrorMessage = "El apellido materno es obligatorio")]
    [StringLength(60, ErrorMessage = "El apellido materno no puede superar 60 caracteres")]
    public string? StuApMaterno { get; set; }

    [Required(ErrorMessage = "La carrera es obligatoria")]
    public CarreraRequest? StuCarrera { get; set; }

    [Required(ErrorMessage = "El semestre es obligatorio")]
    [Range(1, 10, ErrorMessage = "El semestre debe estar entre 1 y 10")]
    public int? StuSemestre { get; set; }

    [Required(ErrorMessage = "El promedio es obligatorio")]
    [Range(0.0, 100.0, ErrorMessage = "El promedio debe estar entre 0 y 100")]
    public decimal? StuPromedio { get; set; }

    [Required(ErrorMessage = "El CI es obligatorio")]
    [RegularExpression(@"^\d{5,15}$", ErrorMessage = "El CI debe tener entre 5 y 15 dígitos")]
    public string? StuCi { get; set; }

    [Required(ErrorMessage = "El correo es obligatorio")]
    [EmailAddress(ErrorMessage = "El correo no tiene un formato válido")]
    [StringLength(120, ErrorMessage = "El correo no puede superar 120 caracteres")]
    public string? StuCorreo { get; set; }

    [RegularExpression("^[AIG]$", ErrorMessage = "El estado debe ser A, I o G")]
    public string? StuEstado { get; set; }

    [Required(ErrorMessage = "La fecha de ingreso es obligatoria")]
    public DateOnly? StuFechaIngreso { get; set; }
}
