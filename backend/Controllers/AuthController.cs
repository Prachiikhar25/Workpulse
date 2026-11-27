using EmployeeTaskPortal.Api.Models;
using EmployeeTaskPortal.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeTaskPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public ActionResult<LoginResponse> Login([FromBody] LoginRequest request)
    {
        var result = authService.Authenticate(request);
        if (result is null)
        {
            return Unauthorized(new { message = "Invalid email or password. Try admin@company.com / Admin@123" });
        }

        return Ok(result);
    }
}
