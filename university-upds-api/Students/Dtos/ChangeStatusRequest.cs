using System.ComponentModel.DataAnnotations;

namespace UniversityUpds.Api.Students.Dtos;

public class ChangeStatusRequest
{
    [Required(ErrorMessage = "El estado es obligatorio")]
    [RegularExpression("^[AIG]$", ErrorMessage = "El estado debe ser A, I o G")]
    public string? StuEstado { get; set; }
}
