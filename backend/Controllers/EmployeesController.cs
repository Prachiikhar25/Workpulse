using EmployeeTaskPortal.Api.Filters;
using EmployeeTaskPortal.Api.Models;
using EmployeeTaskPortal.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeTaskPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[RequireToken]
public class EmployeesController(PortalDataService dataService) : ControllerBase
{
    [HttpGet]
    public ActionResult<List<Employee>> GetEmployees([FromQuery] string? search, [FromQuery] string? department)
    {
        return Ok(dataService.GetEmployees(search, department));
    }

    [HttpGet("{id:int}")]
    public ActionResult<EmployeeDetailResponse> GetEmployeeDetail(int id)
    {
        var detail = dataService.GetEmployeeDetail(id);
        if (detail is null)
        {
            return NotFound(new { message = $"Employee with ID {id} was not found." });
        }

        return Ok(detail);
    }
}
