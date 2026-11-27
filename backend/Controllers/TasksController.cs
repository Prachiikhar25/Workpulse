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
    [HttpPost]
    public ActionResult<TaskItem> CreateTask([FromBody] CreateTaskRequest request)
    {
        var created = dataService.CreateTask(request);
        if (created is null)
        {
            return BadRequest(new { message = "Valid EmployeeId and Task Title are required." });
        }

        return CreatedAtAction(nameof(CreateTask), new { id = created.Id }, created);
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
