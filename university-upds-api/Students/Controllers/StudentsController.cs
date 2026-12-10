using Microsoft.AspNetCore.Mvc;
using UniversityUpds.Api.Students.Dtos;
using UniversityUpds.Api.Students.Services;

namespace UniversityUpds.Api.Students.Controllers;

[ApiController]
[Route("api/students")]
public class StudentsController(StudentsService studentsService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> FindAll() =>
        Ok(await studentsService.FindAllAsync());

    [HttpGet("active")]
    public async Task<IActionResult> FindActive() =>
        Ok(await studentsService.FindActiveAsync());

    [HttpGet("status/{estado}")]
    public async Task<IActionResult> FindByStatus(string estado) =>
        Ok(await studentsService.FindByStatusAsync(estado));

    [HttpGet("document/{ci}")]
    public async Task<IActionResult> FindByDocument(string ci) =>
        Ok(await studentsService.FindByDocumentAsync(ci));

    [HttpGet("validate/{codigo}")]
    public async Task<IActionResult> ValidateEnrollment(string codigo) =>
        Ok(await studentsService.ValidateEnrollmentAsync(codigo));

    [HttpGet("graduated")]
    public async Task<IActionResult> FindGraduated() =>
        Ok(await studentsService.FindGraduatedAsync());

    [HttpGet("statistics")]
    public async Task<IActionResult> GetStatistics() =>
        Ok(await studentsService.GetStatisticsAsync());

    [HttpGet("semester/{semestre}")]
    public async Task<IActionResult> FindBySemester(int semestre) =>
        Ok(await studentsService.FindBySemesterAsync(semestre));

    [HttpGet("career/{carrera}")]
    public async Task<IActionResult> FindByCareer(string carrera) =>
        Ok(await studentsService.FindByCareerAsync(carrera));

    [HttpGet("average/{promedio}")]
    public async Task<IActionResult> FindByMinAverage(decimal promedio) =>
        Ok(await studentsService.FindByMinAverageAsync(promedio));

    [HttpGet("{id}")]
    public async Task<IActionResult> FindById(int id) =>
        Ok(await studentsService.FindByIdAsync(id));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStudentRequest request)
    {
        var student = await studentsService.CreateAsync(request);
        return CreatedAtAction(nameof(FindById), new { id = student.StuId }, student);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentRequest request) =>
        Ok(await studentsService.UpdateAsync(id, request));

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> ChangeStatus(int id, [FromBody] ChangeStatusRequest request) =>
        Ok(await studentsService.ChangeStatusAsync(id, request.StuEstado!));

    [HttpPatch("{id}/semester")]
    public async Task<IActionResult> UpdateSemester(int id, [FromBody] UpdateSemesterRequest request) =>
        Ok(await studentsService.UpdateSemesterAsync(id, request.StuSemestre!.Value));

    [HttpPatch("{id}")]
    public async Task<IActionResult> Patch(int id, [FromBody] PatchStudentRequest request) =>
        Ok(await studentsService.PatchAsync(id, request));

    [HttpDelete("{id}")]
    public async Task<IActionResult> Remove(int id) =>
        Ok(await studentsService.RemoveAsync(id));
}
