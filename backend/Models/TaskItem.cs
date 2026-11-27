namespace EmployeeTaskPortal.Api.Models;

public class TaskItem
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Priority { get; set; } = "Medium"; // Low | Medium | High
    public string Status { get; set; } = "Pending";  // Pending | In Progress | Completed
    public string DueDate { get; set; } = string.Empty;
}

public record CreateTaskRequest(
    int EmployeeId,
    string Title,
    string Description,
    string Priority,
    string DueDate
);

public record UpdateTaskStatusRequest(string Status);
