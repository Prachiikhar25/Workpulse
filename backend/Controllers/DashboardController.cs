using EmployeeTaskPortal.Api.Filters;
using EmployeeTaskPortal.Api.Models;
using EmployeeTaskPortal.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeTaskPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[RequireToken]
public class DashboardController(PortalDataService dataService) : ControllerBase
{
    [HttpGet]
    public ActionResult<DashboardSummary> GetSummary()
    {
        return Ok(dataService.GetDashboardSummary());
    }
}
