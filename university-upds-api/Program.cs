using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;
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
        options.UseSqlServer(
            builder.Configuration.GetConnectionString("UpdsDb"),
            sql => sql.EnableRetryOnFailure()));
    builder.Services.AddScoped<IStudentsRepository, EfStudentsRepository>();
}

builder.Services.AddScoped<StudentsService>();
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["ApiKey"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.ApiKey,
            In = ParameterLocation.Header,
            Name = "x-api-key",
        };

        document.Security ??= [];
        document.Security.Add(new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("ApiKey", document)] = [],
        });

        return Task.CompletedTask;
    });
});

var app = builder.Build();

if (!usaMemoria)
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<UpdsDbContext>();
    dbContext.Database.EnsureCreated();

    var codigosExistentes = dbContext.Estudiantes.Select(s => s.StuCodigo).ToHashSet();
    var nuevos = StudentsData.CreateSeed().Where(s => !codigosExistentes.Contains(s.StuCodigo)).ToList();
    if (nuevos.Count > 0)
    {
        dbContext.Estudiantes.AddRange(nuevos);
        dbContext.SaveChanges();
    }
}

app.UseMiddleware<ApiExceptionMiddleware>();
app.UseMiddleware<ApiKeyMiddleware>();

app.MapOpenApi();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/openapi/v1.json", "University UPDS API");
    options.RoutePrefix = "docs";
});

app.MapControllers();

app.Run();
