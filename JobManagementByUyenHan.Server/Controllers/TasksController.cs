using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize(Roles = "Admin")]
    public class TasksController : ControllerBase
    {
        private readonly DBContext _context;

        public TasksController(DBContext context)
        {
            _context = context;
        }

        // GET: api/Tasks
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Models.Task>>> GetTasks()
        {
            var parentTasks = await _context.Tasks
                .Include(t => t.AssignedToNavigation)
                .Where(t => t.ParentTaskId == null)
                .ToListAsync();

            foreach (var task in parentTasks)
            {
                await UpdateParentTaskStatus(task.TaskId); // 🔄 cập nhật trước khi trả về
            }

            return parentTasks;
        }


        // GET: api/Tasks/project/5
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<IEnumerable<Models.Task>>> GetTasksByProject(int projectId)
        {
            var tasks = await _context.Tasks
                .Include(t => t.AssignedToNavigation)
                .Where(t => t.ProjectId == projectId && t.ParentTaskId == null)
                .ToListAsync();

            foreach (var task in tasks)
            {
                await UpdateParentTaskStatus(task.TaskId); // 🔄 cập nhật luôn
            }

            return tasks;
        }


        // GET: api/Tasks/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Models.Task>> GetTask(int id)
        {
            await UpdateParentTaskStatus(id); // 🔄 cập nhật trước khi lấy

            var task = await _context.Tasks
                .Include(t => t.AssignedToNavigation)
                .FirstOrDefaultAsync(t => t.TaskId == id);

            if (task == null)
                return NotFound("Không tìm thấy công việc.");

            return task;
        }


        [HttpPost]
        public async Task<ActionResult<Models.Task>> PostTask(Models.Task task)
        {
            if (string.IsNullOrWhiteSpace(task.TaskName))
                return BadRequest("Tên công việc không được để trống.");

            if (string.IsNullOrWhiteSpace(task.Status))
                task.Status = "pending";

            task.CreatedAt = DateTime.Now;
            if (task.Progress == null)
                task.Progress = 0;

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            await UpdateProjectStatus(task.ProjectId!.Value);

            if (task.ParentTaskId != null)
            {
                await UpdateParentTaskStatus(task.ParentTaskId.Value);
            }

            // ✅ Gửi thông báo cho người được giao việc
            if (task.AssignedTo != null)
            {
                var assignee = await _context.Users.FindAsync(task.AssignedTo);
                if (assignee != null)
                {
                    var notification = new Notification
                    {
                        UserId = assignee.UserId,
                        Message = $"Bạn vừa được giao công việc: \"{task.TaskName}\"",
                        IsRead = false,
                        CreatedAt = DateTime.Now
                    };

                    _context.Notifications.Add(notification);
                    await _context.SaveChangesAsync();
                }
            }

            return CreatedAtAction(nameof(GetTask), new { id = task.TaskId }, task);
        }



        // PUT: api/Tasks/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTask(int id, Models.Task task)
        {
            if (id != task.TaskId)
                return BadRequest("ID không khớp.");

            if (string.IsNullOrWhiteSpace(task.TaskName))
                return BadRequest("Tên công việc không được để trống.");

            if (string.IsNullOrWhiteSpace(task.Status))
                return BadRequest("Trạng thái không được để trống.");

            var existingTask = await _context.Tasks.FindAsync(id);
            if (existingTask == null)
                return NotFound("Công việc không tồn tại.");

            // Cập nhật trường
            existingTask.TaskName = task.TaskName;
            existingTask.Description = task.Description;
            existingTask.StartDate = task.StartDate;
            existingTask.DueDate = task.DueDate;
            existingTask.Status = task.Status;
            existingTask.Priority = task.Priority;
            existingTask.ProjectId = task.ProjectId;
            existingTask.ParentTaskId = task.ParentTaskId;
            if (task.AssignedTo != null)
                existingTask.AssignedTo = task.AssignedTo;

            try
            {
                await _context.SaveChangesAsync();

                // ✅ Nếu là subtask thì cập nhật lại trạng thái cha
                // ✅ Nếu là subtask thì cập nhật lại trạng thái cha
                if (existingTask.ParentTaskId != null)
                {
                    await UpdateParentTaskStatus(existingTask.ParentTaskId.Value);
                }
                await UpdateProjectStatus(existingTask.ProjectId!.Value); // 👈 thêm dòng này


            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TaskExists(id))
                    return NotFound("Công việc không tồn tại.");
                else
                    throw;
            }

            return Ok("Cập nhật công việc thành công.");
        }


        // DELETE: api/Tasks/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
                return NotFound("Không tìm thấy công việc.");

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();

            return Ok("Xóa công việc thành công.");
        }

        // GET: api/Tasks/subtasks/1008
        [HttpGet("subtasks/{parentTaskId}")]
        public async Task<ActionResult<IEnumerable<Models.Task>>> GetSubtasksByParentTaskId(int parentTaskId)
        {
            var subtasks = await _context.Tasks
                .Include(t => t.AssignedToNavigation)
                .Where(t => t.ParentTaskId == parentTaskId)
                .ToListAsync();

            return Ok(subtasks);
        }

        // GET: api/Tasks/subtasks/manager/{managerId}
        [HttpGet("subtasks/manager/{managerId}")]
        public async Task<ActionResult<IEnumerable<Models.Task>>> GetSubtasksForManager(int managerId)
        {
            return await _context.Tasks
                .Include(t => t.AssignedToNavigation)
                .Where(t => t.ParentTaskId != null && t.AssignedBy == managerId)
                .ToListAsync();
        }

        private bool TaskExists(int id)
        {
            return _context.Tasks.Any(e => e.TaskId == id);
        }

        private async System.Threading.Tasks.Task UpdateProjectStatus(int projectId)
        {
            var tasks = await _context.Tasks
                .Where(t => t.ProjectId == projectId && t.IsDeleted != true)
                .ToListAsync();

            if (!tasks.Any())
                return;

            var allCompleted = tasks.All(t => t.Status == "completed");
            var anyInProgress = tasks.Any(t => t.Status == "in_progress");
            var anyOnHold = tasks.Any(t => t.Status == "on_hold");

            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) return;

            if (allCompleted)
                project.Status = "completed";
            else if (anyInProgress)
                project.Status = "in_progress";
            else if (anyOnHold)
                project.Status = "on_hold";
            else
                project.Status = "pending";

            _context.Entry(project).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }


        // GET: api/Tasks/assigned/5
        [HttpGet("assigned/{userId}")]
        public async Task<ActionResult<IEnumerable<Models.Task>>> GetTasksAssignedToUser(int userId)
        {
            var tasks = await _context.Tasks
                .Where(t => t.AssignedTo == userId)
                .ToListAsync();

            return tasks;
        }










        private async System.Threading.Tasks.Task UpdateParentTaskStatus(int parentTaskId)
        {
            var subtasks = await _context.Tasks
                .Where(t => t.ParentTaskId == parentTaskId && t.IsDeleted != true)
                .ToListAsync();

            var parentTask = await _context.Tasks.FindAsync(parentTaskId);
            if (parentTask != null)
            {
                if (subtasks.Count == 0)
                {
                    // ❗ Chưa có subtask thì không cho đánh dấu hoàn thành
                    parentTask.Status = "pending";
                    parentTask.Progress = 0;
                }
                else
                {
                    int averageProgress = (int)Math.Round(subtasks.Average(t => t.Progress ?? 0));
                    parentTask.Progress = averageProgress;

                    // ⚠ Xử lý theo trạng thái các subtask
                    if (subtasks.All(s => s.Status == "completed"))
                        parentTask.Status = "completed";
                    else if (subtasks.All(s => s.Status == "pending"))
                        parentTask.Status = "pending";
                    else if (subtasks.All(s => s.Status == "nearly_done" || s.Status == "completed"))
                        parentTask.Status = "nearly_done";
                    else if (subtasks.Any(s => s.Status == "in_progress" || s.Status == "on_hold"))
                        parentTask.Status = "in_progress";
                    else
                        parentTask.Status = "pending"; // fallback
                }

                _context.Entry(parentTask).State = EntityState.Modified;
                await _context.SaveChangesAsync();
            }
        }


    }
}
