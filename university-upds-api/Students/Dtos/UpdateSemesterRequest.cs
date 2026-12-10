using System.ComponentModel.DataAnnotations;

namespace UniversityUpds.Api.Students.Dtos;

public class UpdateSemesterRequest
{
    [Required(ErrorMessage = "El semestre es obligatorio")]
    [Range(1, 10, ErrorMessage = "El semestre debe estar entre 1 y 10")]
    public int? StuSemestre { get; set; }
}
