using System;
using System.Collections.Generic;

namespace JobManagementByUyenHan.Server.Models;

public partial class Task
{
    public int TaskId { get; set; }

    public string? TaskName { get; set; }

    public string? Description { get; set; }

    public int? AssignedBy { get; set; }

    public int? AssignedTo { get; set; }

    public int? ProjectId { get; set; }

    public int? ParentTaskId { get; set; }

    public string? Status { get; set; }

    public string? Priority { get; set; }

    public DateOnly? DueDate { get; set; }

    public bool? IsDeleted { get; set; }

    public DateTime? CreatedAt { get; set; }

    public DateOnly? StartDate { get; set; }

    public int? Progress { get; set; }

    public int? DepartmentId { get; set; }

    public virtual User? AssignedByNavigation { get; set; }

    public virtual User? AssignedToNavigation { get; set; }

    public virtual ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();

    public virtual ICollection<CalendarView> CalendarViews { get; set; } = new List<CalendarView>();

    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();

    public virtual Department? Department { get; set; }

    public virtual ICollection<Task> InverseParentTask { get; set; } = new List<Task>();

    public virtual Task? ParentTask { get; set; }

    public virtual Project? Project { get; set; }
}
