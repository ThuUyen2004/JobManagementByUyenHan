using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobTask = JobManagementByUyenHan.Server.Models.Task;
using JobManagementByUyenHan.Server.Models;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MyTasksController : ControllerBase
    {
        private readonly DBContext _context;

        public MyTasksController(DBContext context)
        {
            _context = context;
        }

        // GET: api/MyTasks/user/5
        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<JobTask>>> GetTasksByUser(int userId)
        {
            var tasks = await _context.Tasks
                .Include(t => t.Project) // Ensure project name is included
                .Where(t => t.AssignedTo == userId && (t.IsDeleted == null || t.IsDeleted == false))
                .ToListAsync();

            if (tasks == null || tasks.Count == 0)
            {
                return NotFound("No tasks found for the user.");
            }

            return Ok(tasks);
        }

        // GET: api/MyTasks
        [HttpGet]
        public async Task<ActionResult<IEnumerable<JobTask>>> GetAllTasks()
        {
            return await _context.Tasks.Include(t => t.Project).ToListAsync();
        }

        [HttpGet("assigned-to/{userId}")]
        public async Task<IActionResult> GetTasksAssignedToUser(int userId)
        {
            var tasks = await _context.Tasks
                .Include(t => t.ParentTask) // 👈 Lấy công việc gốc
                .Where(t => t.AssignedTo == userId && (t.IsDeleted == null || t.IsDeleted == false))
                .Select(t => new
                {
                    TaskId = t.TaskId,
                    TaskName = t.TaskName,
                    Status = t.Status,
                    StartDate = t.StartDate,
                    DueDate = t.DueDate,
                    Progress = t.Progress, // ✅ thêm dòng này
                    ProjectName = t.ParentTask != null ? t.ParentTask.TaskName : null, // 👈 sửa: thay vì tên Project, dùng task gốc
                    ProjectDescription = t.ParentTask != null ? t.ParentTask.Description : null // ← DÒNG QUAN TRỌNG

                })
                .ToListAsync();

            return Ok(tasks);
        }



        // PUT: api/MyTasks/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTask(int id, JobTask task)
        {
            if (id != task.TaskId)
            {
                return BadRequest();
            }

            _context.Entry(task).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TaskExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/MyTasks/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
            {
                return NotFound();
            }

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool TaskExists(int id)
        {
            return _context.Tasks.Any(e => e.TaskId == id);
        }
    }
}
