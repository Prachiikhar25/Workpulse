namespace EmployeeTaskPortal.Api.Models;

public class Employee
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string AvatarInitials { get; set; } = string.Empty;
    public string Status { get; set; } = "Active";
}

public record EmployeeDetailResponse(
    Employee Employee,
    List<TaskItem> Tasks,
    int CompletedCount,
    int PendingCount,
    int InProgressCount
);
