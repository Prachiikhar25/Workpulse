using EmployeeTaskPortal.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace EmployeeTaskPortal.Api.Filters;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class RequireTokenAttribute : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext context)
    {
        var authHeader = context.HttpContext.Request.Headers.Authorization.ToString();
        if (string.IsNullOrWhiteSpace(authHeader) || !authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            context.Result = new UnauthorizedObjectResult(new { message = "Missing Authorization Bearer token." });
            return;
        }

        var token = authHeader["Bearer ".Length..].Trim();
        var authService = context.HttpContext.RequestServices.GetRequiredService<AuthService>();
        if (!authService.ValidateToken(token))
        {
            context.Result = new UnauthorizedObjectResult(new { message = "Invalid or expired token. Please log in again." });
        }
    }
}
