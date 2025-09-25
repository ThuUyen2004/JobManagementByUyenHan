using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize(Roles = "Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly DBContext _context;

        public ReportsController(DBContext context)
        {
            _context = context;
        }

        // CRUD mặc định cho bảng Reports
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Report>>> GetReports()
        {
            return await _context.Reports.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Report>> GetReport(int id)
        {
            var report = await _context.Reports.FindAsync(id);
            if (report == null)
                return NotFound();
            return report;
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutReport(int id, Report report)
        {
            if (id != report.ReportId)
                return BadRequest();

            _context.Entry(report).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ReportExists(id))
                    return NotFound();
                else
                    throw;
            }

            return NoContent();
        }

        [HttpPost]
        public async Task<ActionResult<Report>> PostReport(Report report)
        {
            _context.Reports.Add(report);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetReport), new { id = report.ReportId }, report);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReport(int id)
        {
            var report = await _context.Reports.FindAsync(id);
            if (report == null)
                return NotFound();

            _context.Reports.Remove(report);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool ReportExists(int id)
        {
            return _context.Reports.Any(e => e.ReportId == id);
        }

        [HttpPost("save-report")]
        public async Task<IActionResult> SaveStatisticsAsReport()
        {
            var tasksByStatus = await _context.Tasks
                .GroupBy(t => t.Status)
                .Select(g => new { status = g.Key, taskCount = g.Count() })
                .ToListAsync();

            var tasksByDepartment = await _context.Tasks
      .Where(t => t.DepartmentId != null)
      .GroupBy(t => t.Department.DepartmentName)
      .Select(g => new { department = g.Key, taskCount = g.Count() })
      .ToListAsync();


            var tasksByMonth = await _context.Tasks
                .Where(t => t.CreatedAt.HasValue)
                .GroupBy(t => new { t.CreatedAt.Value.Year, t.CreatedAt.Value.Month })
                .Select(g => new { month = $"{g.Key.Month}/{g.Key.Year}", taskCount = g.Count() })
                .ToListAsync();

            var reportData = new
            {
                tasksByStatus,
                tasksByDepartment,
                tasksByMonth
            };

            var report = new Report
            {
                DepartmentId = null, // nếu là báo cáo toàn hệ thống
                ReportType = "Thống kê tổng hợp",
                ReportData = System.Text.Json.JsonSerializer.Serialize(reportData),
                CreatedAt = DateTime.Now
            };

            _context.Reports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(report);
        }



        [HttpGet("report-summary")]
        public async Task<IActionResult> GetReportSummary([FromQuery] int userId, [FromQuery] string role)
        {
            IQueryable<JobManagementByUyenHan.Server.Models.Task> query = _context.Tasks
                .Where(t => t.IsDeleted == null || t.IsDeleted == false);

            if (role == "Manager")
            {
                var manager = await _context.Users.FindAsync(userId);
                if (manager == null) return NotFound("Người dùng không tồn tại");
                query = query.Where(t => t.DepartmentId == manager.DepartmentId);
            }
            else if (role == "Staff")
            {
                query = query.Where(t => t.AssignedTo == userId);
            }
            // Role khác (Admin...) => không filter gì cả (lấy tất)

            var result = await query
                .GroupBy(t => t.Status)
                .Select(g => new {
                    Status = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();

            return Ok(result);
        }


        [HttpGet("statistics")]
        public async Task<IActionResult> GetStatistics([FromQuery] string? role, [FromQuery] int? userId)
        {
            var baseQuery = _context.Tasks
                .Include(t => t.Department)
                .Where(t => t.DepartmentId != null && (t.IsDeleted == null || t.IsDeleted == false));

            if (role == "Manager")
            {
                if (userId == null) return BadRequest("userId là bắt buộc đối với vai trò Manager");

                var user = await _context.Users.FindAsync(userId.Value);
                if (user == null) return NotFound("Không tìm thấy người dùng");

                baseQuery = baseQuery.Where(t => t.DepartmentId == user.DepartmentId);
            }
            else if (role == "Staff")
            {
                if (userId == null) return BadRequest("userId là bắt buộc đối với vai trò Staff");

                baseQuery = baseQuery.Where(t => t.AssignedTo == userId.Value);
            }
            // Role khác (Admin...) => không filter gì thêm

            var tasksByStatus = await baseQuery
                .GroupBy(t => t.Status)
                .Select(g => new { status = g.Key, count = g.Count() })
                .ToListAsync();

            var tasksByDepartment = await baseQuery
                .GroupBy(t => t.Department.DepartmentName)
                .Select(g => new { department = g.Key, taskCount = g.Count() })
                .ToListAsync();

            var tasksByDepartmentAndStatus = await baseQuery
                .GroupBy(t => new { t.Department.DepartmentName, t.Status })
                .Select(g => new
                {
                    department = g.Key.DepartmentName,
                    status = g.Key.Status,
                    count = g.Count()
                })
                .ToListAsync();

            var tasksByMonth = await baseQuery
                .Where(t => t.CreatedAt.HasValue)
                .GroupBy(t => new { t.CreatedAt.Value.Year, t.CreatedAt.Value.Month })
                .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
                .Select(g => new
                {
                    month = $"{g.Key.Month}/{g.Key.Year}",
                    count = g.Count()
                })
                .ToListAsync();

            return Ok(new
            {
                totalTasks = await baseQuery.CountAsync(),
                tasksByStatus,
                tasksByDepartment,
                tasksByDepartmentAndStatus,
                tasksByMonth
            });
        }




    }
}
