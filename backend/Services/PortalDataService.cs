using EmployeeTaskPortal.Api.Models;

namespace EmployeeTaskPortal.Api.Services;

public class PortalDataService
{
    private readonly object _lock = new();
    private readonly List<Employee> _employees;
    private readonly List<TaskItem> _tasks;
    private int _nextTaskId;

    public PortalDataService()
    {
        _employees =
        [
            new Employee
            {
                Id = 1, Name = "Aarav Mehta", Role = "Senior .NET Developer", Department = "Engineering",
                Email = "aarav.mehta@company.com", Phone = "+91 98765 41001", Location = "Bengaluru",
                AvatarInitials = "AM", Status = "Active"
            },
            new Employee
            {
                Id = 2, Name = "Sneha Iyer", Role = "Frontend Angular Lead", Department = "Engineering",
                Email = "sneha.iyer@company.com", Phone = "+91 98765 41002", Location = "Pune",
                AvatarInitials = "SI", Status = "Active"
            },
            new Employee
            {
                Id = 3, Name = "Rohan Kulkarni", Role = "Product Manager", Department = "Product",
                Email = "rohan.k@company.com", Phone = "+91 98765 41003", Location = "Mumbai",
                AvatarInitials = "RK", Status = "Active"
            },
            new Employee
            {
                Id = 4, Name = "Ananya Nair", Role = "QA Automation Engineer", Department = "QA",
                Email = "ananya.nair@company.com", Phone = "+91 98765 41004", Location = "Hyderabad",
                AvatarInitials = "AN", Status = "Active"
            },
            new Employee
            {
                Id = 5, Name = "Vikram Joshi", Role = "UI/UX Designer", Department = "Design",
                Email = "vikram.joshi@company.com", Phone = "+91 98765 41005", Location = "Bengaluru",
                AvatarInitials = "VJ", Status = "Active"
            },
            new Employee
            {
                Id = 6, Name = "Meera Deshmukh", Role = "DevOps Engineer", Department = "Operations",
                Email = "meera.d@company.com", Phone = "+91 98765 41006", Location = "Pune",
                AvatarInitials = "MD", Status = "On Leave"
            },
            new Employee
            {
                Id = 7, Name = "Kabir Kapoor", Role = "Full Stack Developer", Department = "Engineering",
                Email = "kabir.kapoor@company.com", Phone = "+91 98765 41007", Location = "Gurugram",
                AvatarInitials = "KK", Status = "Active"
            },
            new Employee
            {
                Id = 8, Name = "Divya Reddy", Role = "Business Analyst", Department = "Product",
                Email = "divya.reddy@company.com", Phone = "+91 98765 41008", Location = "Hyderabad",
                AvatarInitials = "DR", Status = "Active"
            }
        ];

        _tasks =
        [
            new TaskItem
            {
                Id = 1, EmployeeId = 1, EmployeeName = "Aarav Mehta",
                Title = "Build Employee REST API Endpoints",
                Description = "Create GET endpoints with search and department filtering in .NET 9 Web API.",
                Priority = "High", Status = "Completed", DueDate = "2026-11-25"
            },
            new TaskItem
            {
                Id = 2, EmployeeId = 1, EmployeeName = "Aarav Mehta",
                Title = "Implement Token Validation Filter",
                Description = "Add HMAC token check on protected API routes.",
                Priority = "High", Status = "In Progress", DueDate = "2026-11-28"
            },
            new TaskItem
            {
                Id = 3, EmployeeId = 2, EmployeeName = "Sneha Iyer",
                Title = "Design Angular Login & Auth Guard",
                Description = "Connect login form with backend API and protect internal routes.",
                Priority = "High", Status = "Completed", DueDate = "2026-11-26"
            },
            new TaskItem
            {
                Id = 4, EmployeeId = 2, EmployeeName = "Sneha Iyer",
                Title = "Employee Directory Table & Search",
                Description = "Display employee directory cards/table with instant search and department dropdown.",
                Priority = "Medium", Status = "In Progress", DueDate = "2026-11-29"
            },
            new TaskItem
            {
                Id = 5, EmployeeId = 3, EmployeeName = "Rohan Kulkarni",
                Title = "Finalize Q4 Sprint Roadmap",
                Description = "Align engineering and QA milestones for upcoming release.",
                Priority = "Medium", Status = "Completed", DueDate = "2026-11-24"
            },
            new TaskItem
            {
                Id = 6, EmployeeId = 3, EmployeeName = "Rohan Kulkarni",
                Title = "Stakeholder Demo Review Deck",
                Description = "Prepare executive walkthrough for portal v1.",
                Priority = "Low", Status = "Pending", DueDate = "2026-12-02"
            },
            new TaskItem
            {
                Id = 7, EmployeeId = 4, EmployeeName = "Ananya Nair",
                Title = "Write API Smoke Test Cases",
                Description = "Verify status codes for Login, Employees, and Tasks APIs.",
                Priority = "High", Status = "Completed", DueDate = "2026-11-26"
            },
            new TaskItem
            {
                Id = 8, EmployeeId = 4, EmployeeName = "Ananya Nair",
                Title = "Cross-Browser UI Testing",
                Description = "Validate Angular views on Chrome and Edge.",
                Priority = "Medium", Status = "Pending", DueDate = "2026-12-01"
            },
            new TaskItem
            {
                Id = 9, EmployeeId = 5, EmployeeName = "Vikram Joshi",
                Title = "Dashboard KPI Card Layout",
                Description = "Create clean spacing and status badge color hierarchy.",
                Priority = "Medium", Status = "Completed", DueDate = "2026-11-25"
            },
            new TaskItem
            {
                Id = 10, EmployeeId = 6, EmployeeName = "Meera Deshmukh",
                Title = "Configure CI/CD Build Pipeline",
                Description = "Automate dotnet build and ng build checks on push.",
                Priority = "High", Status = "Pending", DueDate = "2026-12-03"
            },
            new TaskItem
            {
                Id = 11, EmployeeId = 7, EmployeeName = "Kabir Kapoor",
                Title = "Integrate HTTP Auth Interceptor",
                Description = "Automatically attach Bearer token on outgoing Angular HTTP calls.",
                Priority = "High", Status = "In Progress", DueDate = "2026-11-28"
            },
            new TaskItem
            {
                Id = 12, EmployeeId = 8, EmployeeName = "Divya Reddy",
                Title = "Document Functional Requirements",
                Description = "Capture user stories and acceptance criteria for task workflows.",
                Priority = "Low", Status = "Completed", DueDate = "2026-11-23"
            }
        ];

        _nextTaskId = _tasks.Max(t => t.Id) + 1;
    }

    public DashboardSummary GetDashboardSummary()
    {
        lock (_lock)
        {
            var totalTasks = _tasks.Count;
            var completed = _tasks.Count(t => t.Status == "Completed");
            var inProgress = _tasks.Count(t => t.Status == "In Progress");
            var pending = _tasks.Count(t => t.Status == "Pending");
            var rate = totalTasks == 0 ? 0 : (int)Math.Round(completed * 100.0 / totalTasks);

            var deptBreakdown = _employees
                .GroupBy(e => e.Department)
                .Select(g => new DepartmentCount(g.Key, g.Count()))
                .OrderByDescending(d => d.Count)
                .ToList();

            var recentTasks = _tasks
                .OrderByDescending(t => t.Id)
                .Take(5)
                .ToList();

            return new DashboardSummary(
                TotalEmployees: _employees.Count,
                ActiveEmployees: _employees.Count(e => e.Status == "Active"),
                TotalTasks: totalTasks,
                CompletedTasks: completed,
                InProgressTasks: inProgress,
                PendingTasks: pending,
                CompletionRate: rate,
                RecentTasks: recentTasks,
                DepartmentBreakdown: deptBreakdown
            );
        }
    }

    public List<Employee> GetEmployees(string? search, string? department)
    {
        lock (_lock)
        {
            IEnumerable<Employee> query = _employees;

            if (!string.IsNullOrWhiteSpace(department) && !department.Equals("All", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(e => e.Department.Equals(department.Trim(), StringComparison.OrdinalIgnoreCase));
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(e =>
                    e.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    e.Role.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    e.Email.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    e.Location.Contains(term, StringComparison.OrdinalIgnoreCase));
            }

            return query.ToList();
        }
    }

    public EmployeeDetailResponse? GetEmployeeDetail(int id)
    {
        lock (_lock)
        {
            var employee = _employees.FirstOrDefault(e => e.Id == id);
            if (employee is null)
            {
                return null;
            }

            var tasks = _tasks.Where(t => t.EmployeeId == id).OrderByDescending(t => t.Id).ToList();
            return new EmployeeDetailResponse(
                Employee: employee,
                Tasks: tasks,
                CompletedCount: tasks.Count(t => t.Status == "Completed"),
                PendingCount: tasks.Count(t => t.Status == "Pending"),
                InProgressCount: tasks.Count(t => t.Status == "In Progress")
            );
        }
    }

    public TaskItem? GetTaskById(int id)
    {
        lock (_lock)
        {
            return _tasks.FirstOrDefault(t => t.Id == id);
        }
    }

    public (TaskItem? Task, string? Error) CreateTask(CreateTaskRequest request)
    {
        lock (_lock)
        {
            var employee = _employees.FirstOrDefault(e => e.Id == request.EmployeeId);
            if (employee is null || string.IsNullOrWhiteSpace(request.Title))
            {
                return (null, "Valid EmployeeId and Task Title are required.");
            }

            string dueDate;
            if (string.IsNullOrWhiteSpace(request.DueDate))
            {
                dueDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(5)).ToString("yyyy-MM-dd");
            }
            else if (DateOnly.TryParseExact(request.DueDate.Trim(), "yyyy-MM-dd", out var parsedDate))
            {
                dueDate = parsedDate.ToString("yyyy-MM-dd");
            }
            else
            {
                return (null, "DueDate must be a valid date in YYYY-MM-DD format.");
            }

            var validPriorities = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "Low", "Medium", "High" };
            var priority = validPriorities.Contains(request.Priority) ? request.Priority : "Medium";

            var newTask = new TaskItem
            {
                Id = _nextTaskId++,
                EmployeeId = employee.Id,
                EmployeeName = employee.Name,
                Title = request.Title.Trim(),
                Description = request.Description?.Trim() ?? string.Empty,
                Priority = char.ToUpper(priority[0]) + priority[1..].ToLower(),
                Status = "Pending",
                DueDate = dueDate
            };

            _tasks.Add(newTask);
            return (newTask, null);
        }
    }

    public TaskItem? UpdateTaskStatus(int taskId, string status)
    {
        lock (_lock)
        {
            var task = _tasks.FirstOrDefault(t => t.Id == taskId);
            if (task is null)
            {
                return null;
            }

            var normalized = status.Trim() switch
            {
                "Pending" => "Pending",
                "In Progress" => "In Progress",
                "Completed" => "Completed",
                _ => null
            };

            if (normalized is null)
            {
                return null;
            }

            task.Status = normalized;
            return task;
        }
    }
}
