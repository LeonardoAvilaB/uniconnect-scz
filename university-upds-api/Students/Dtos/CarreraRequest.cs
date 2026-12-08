using System.ComponentModel.DataAnnotations;

namespace UniversityUpds.Api.Students.Dtos;

public class CarreraRequest
{
    [Required(ErrorMessage = "El código de la carrera es obligatorio")]
    [StringLength(10, ErrorMessage = "El código de la carrera no puede superar 10 caracteres")]
    public string? CarCodigo { get; set; }

    [Required(ErrorMessage = "El nombre de la carrera es obligatorio")]
    [StringLength(100, ErrorMessage = "El nombre de la carrera no puede superar 100 caracteres")]
    public string? CarNombre { get; set; }
}
