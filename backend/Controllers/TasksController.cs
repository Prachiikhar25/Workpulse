using EmployeeTaskPortal.Api.Filters;
using EmployeeTaskPortal.Api.Models;
using EmployeeTaskPortal.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeTaskPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[RequireToken]
public class TasksController(PortalDataService dataService) : ControllerBase
{
    [HttpGet("{id:int}")]
    public ActionResult<TaskItem> GetTaskById(int id)
    {
        var task = dataService.GetTaskById(id);
        if (task is null)
        {
            return NotFound(new { message = $"Task with ID {id} was not found." });
        }

        return Ok(task);
    }

    [HttpPost]
    public ActionResult<TaskItem> CreateTask([FromBody] CreateTaskRequest request)
    {
        var (created, error) = dataService.CreateTask(request);
        if (created is null)
        {
            return BadRequest(new { message = error ?? "Valid EmployeeId and Task Title are required." });
        }

        return CreatedAtAction(nameof(GetTaskById), new { id = created.Id }, created);
    }

    [HttpPatch("{id:int}/status")]
    public ActionResult<TaskItem> UpdateStatus(int id, [FromBody] UpdateTaskStatusRequest request)
    {
        var updated = dataService.UpdateTaskStatus(id, request.Status);
        if (updated is null)
        {
            return BadRequest(new { message = "Task not found or invalid status. Allowed: Pending, In Progress, Completed." });
        }

        return Ok(updated);
    }
}
