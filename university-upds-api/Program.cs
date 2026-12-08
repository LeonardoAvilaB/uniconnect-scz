using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniversityUpds.Api.Common;
using UniversityUpds.Api.Students.Data;
using UniversityUpds.Api.Students.Repositories;
using UniversityUpds.Api.Students.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var mensajes = context.ModelState.Values
                .SelectMany(entry => entry.Errors)
                .Select(error => string.IsNullOrWhiteSpace(error.ErrorMessage)
                    ? "Valor inválido"
                    : error.ErrorMessage)
                .Distinct()
                .ToList();

            return new BadRequestObjectResult(new ValidationErrorResponse(
                mensajes,
                "Bad Request",
                StatusCodes.Status400BadRequest));
        };
    });

var provider = builder.Configuration["Persistence:Provider"] ?? "SqlServer";
var usaMemoria = provider.Equals("Memory", StringComparison.OrdinalIgnoreCase);

if (usaMemoria)
{
    builder.Services.AddSingleton<IStudentsRepository, MemoryStudentsRepository>();
}
else
{
    builder.Services.AddDbContext<UpdsDbContext>(options =>
        options.UseSqlServer(builder.Configuration.GetConnectionString("UpdsDb")));
    builder.Services.AddScoped<IStudentsRepository, EfStudentsRepository>();
}

builder.Services.AddScoped<StudentsService>();

var app = builder.Build();

if (!usaMemoria)
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<UpdsDbContext>();
    dbContext.Database.EnsureCreated();

    if (!dbContext.Estudiantes.Any())
    {
        dbContext.Estudiantes.AddRange(StudentsData.CreateSeed());
        dbContext.SaveChanges();
    }
}

app.UseMiddleware<ApiExceptionMiddleware>();
app.MapControllers();

app.Run();
