using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ManagerIncomingController : ControllerBase
    {
        private readonly DBContext _context;

        public ManagerIncomingController(DBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetIncomingTasksForManager([FromQuery] int managerId)
        {
            var manager = await _context.Users
                .Include(u => u.Department)
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserId == managerId && u.Role.RoleName == "Manager");

            if (manager == null)
                return BadRequest("Không tìm thấy trưởng phòng.");

            var tasks = await _context.Tasks
                .Where(t => t.AssignedTo == managerId && t.AssignedBy != managerId)
                .Include(t => t.Project)
                .ToListAsync();

            // ✅ Cập nhật trạng thái task cha nếu có subtasks
            foreach (var task in tasks.Where(t => t.ParentTaskId == null))
            {
                await UpdateParentTaskStatus(task.TaskId);
            }

            return Ok(tasks);
        }

        private async System.Threading.Tasks.Task UpdateParentTaskStatus(int parentTaskId)
        {
            var subtasks = await _context.Tasks
                .Where(t => t.ParentTaskId == parentTaskId && t.IsDeleted != true)
                .ToListAsync();

            var parentTask = await _context.Tasks.FindAsync(parentTaskId);
            if (parentTask == null) return;

            // ✅ Nếu chưa có subtask nào thì đánh là 'not_assigned' và progress = 0
            if (subtasks.Count == 0)
            {
                parentTask.Status = "not_assigned";
                parentTask.Progress = 0;
            }
            else
            {
                // ✅ Tính progress trung bình nếu có subtask
                parentTask.Progress = (int)Math.Round(subtasks.Average(t => t.Progress ?? 0));

                // ✅ Chuẩn hóa status để tránh lỗi NULL hoặc viết hoa
                var subStatuses = subtasks
                    .Select(s => (s.Status ?? "pending").ToLower())
                    .ToList();

                if (subStatuses.All(s => s == "completed"))
                {
                    parentTask.Status = "completed";
                }
                else if (subStatuses.All(s => s == "pending"))
                {
                    parentTask.Status = "pending";
                }
                else if (subStatuses.All(s => s == "nearly_done" || s == "completed"))
                {
                    parentTask.Status = "nearly_done";
                }
                else if (subStatuses.Any(s =>
                    s == "in_progress" || s == "on_hold" || s == "nearly_done" || s == "pending"))
                {
                    parentTask.Status = "in_progress";
                }
                else
                {
                    parentTask.Status = "pending"; // fallback an toàn
                }
            }

            _context.Entry(parentTask).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }

    }
}
