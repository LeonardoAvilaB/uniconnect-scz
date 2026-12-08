namespace UniversityUpds.Api.Students.Models;

public class Student
{
    public int StuId { get; set; }
    public string StuCodigo { get; set; } = string.Empty;
    public string StuNombres { get; set; } = string.Empty;
    public string StuApPaterno { get; set; } = string.Empty;
    public string StuApMaterno { get; set; } = string.Empty;
    public Carrera StuCarrera { get; set; } = new();
    public int StuSemestre { get; set; }
    public decimal StuPromedio { get; set; }
    public string StuCi { get; set; } = string.Empty;
    public string StuCorreo { get; set; } = string.Empty;
    public string StuEstado { get; set; } = "A";
    public DateOnly StuFechaIngreso { get; set; }
}
