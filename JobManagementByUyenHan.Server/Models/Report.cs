using System;
using System.Collections.Generic;

namespace JobManagementByUyenHan.Server.Models;

public partial class Report
{
    public int ReportId { get; set; }

    public int? DepartmentId { get; set; }

    public int? UserId { get; set; }

    public string? ReportType { get; set; }

    public string? ReportData { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual Department? Department { get; set; }

    public virtual User? User { get; set; }
}
