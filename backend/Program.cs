using EmployeeTaskPortal.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Register application services (Singleton keeps in-memory demo data across requests).
builder.Services.AddSingleton<AuthService>();
builder.Services.AddSingleton<PortalDataService>();

// Enable CORS so Angular frontend (http://localhost:4200) can call this API.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "http://127.0.0.1:4200")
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
        "POST /api/tasks",
        "PATCH /api/tasks/{id}/status"
    }
}));

app.MapControllers();

app.Run();
