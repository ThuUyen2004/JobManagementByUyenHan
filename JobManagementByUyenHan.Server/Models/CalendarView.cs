using System;
using System.Collections.Generic;

namespace JobManagementByUyenHan.Server.Models;

public partial class CalendarView
{
    public int CalendarId { get; set; }

    public int? TaskId { get; set; }

    public DateOnly? CalendarDate { get; set; }

    public virtual Task? Task { get; set; }
}
