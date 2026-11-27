namespace EmployeeTaskPortal.Api.Models;

public record LoginRequest(string Email, string Password);

public record UserInfo(string Name, string Email, string Role);

public record LoginResponse(string Token, UserInfo User);
