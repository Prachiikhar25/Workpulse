using EmployeeTaskPortal.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Register application services (Singleton keeps in-memory demo data across requests).
builder.Services.AddSingleton<AuthService>();
builder.Services.AddSingleton<PortalDataService>();

// Enable CORS for configured frontend origins (defaults to local Angular dev server).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200", "http://127.0.0.1:4200"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AngularFrontend");

app.MapGet("/", () => Results.Ok(new
{
    service = "Employee & Task Management Portal API",
    status = "Running",
    openApiSpec = "/openapi/v1.json",
    endpoints = new[]
    {
        "POST /api/auth/login",
        "GET  /api/dashboard",
        "GET  /api/employees?search=&department=",
        "GET  /api/employees/{id}",
        "GET  /api/tasks/{id}",
        "POST /api/tasks",
        "PATCH /api/tasks/{id}/status"
    }
}));

app.MapControllers();

app.Run();
