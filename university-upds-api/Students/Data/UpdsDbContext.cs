using Microsoft.EntityFrameworkCore;
using UniversityUpds.Api.Students.Models;

namespace UniversityUpds.Api.Students.Data;

public class UpdsDbContext(DbContextOptions<UpdsDbContext> options) : DbContext(options)
{
    public DbSet<Student> Estudiantes => Set<Student>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Student>(entity =>
        {
            entity.ToTable("estudiantes");
            entity.HasKey(s => s.StuId);

            entity.Property(s => s.StuId).HasColumnName("stu_id");
            entity.Property(s => s.StuCodigo).HasColumnName("stu_codigo").HasMaxLength(20).IsRequired();
            entity.Property(s => s.StuNombres).HasColumnName("stu_nombres").HasMaxLength(100).IsRequired();
            entity.Property(s => s.StuApPaterno).HasColumnName("stu_ap_paterno").HasMaxLength(60).IsRequired();
            entity.Property(s => s.StuApMaterno).HasColumnName("stu_ap_materno").HasMaxLength(60).IsRequired();
            entity.Property(s => s.StuSemestre).HasColumnName("stu_semestre");
            entity.Property(s => s.StuPromedio).HasColumnName("stu_promedio").HasPrecision(5, 2);
            entity.Property(s => s.StuCi).HasColumnName("stu_ci").HasMaxLength(20).IsRequired();
            entity.Property(s => s.StuCorreo).HasColumnName("stu_correo").HasMaxLength(120).IsRequired();
            entity.Property(s => s.StuEstado).HasColumnName("stu_estado").HasColumnType("char(1)").HasDefaultValue("A");
            entity.Property(s => s.StuFechaIngreso).HasColumnName("stu_fecha_ingreso").HasColumnType("date");

            entity.OwnsOne(s => s.StuCarrera, carrera =>
            {
                carrera.Property(c => c.CarCodigo).HasColumnName("stu_carrera_codigo").HasMaxLength(10).IsRequired();
                carrera.Property(c => c.CarNombre).HasColumnName("stu_carrera_nombre").HasMaxLength(100).IsRequired();
            });
            entity.Navigation(s => s.StuCarrera).IsRequired();

            entity.HasIndex(s => s.StuCodigo).IsUnique();
            entity.HasIndex(s => s.StuCi).IsUnique();
            entity.HasIndex(s => s.StuCorreo).IsUnique();
        });
    }
}
