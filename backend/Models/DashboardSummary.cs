namespace EmployeeTaskPortal.Api.Models;

public record DepartmentCount(string Department, int Count);

public record DashboardSummary(
    int TotalEmployees,
    int ActiveEmployees,
    int TotalTasks,
    int CompletedTasks,
    int InProgressTasks,
    int PendingTasks,
    int CompletionRate,
    List<TaskItem> RecentTasks,
    List<DepartmentCount> DepartmentBreakdown
);
