// ManagerSubtasksController.cs

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobManagementByUyenHan.Server.Models;
using TaskEntity = JobManagementByUyenHan.Server.Models.Task;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;

[Route("api/[controller]")]
[ApiController]
public class ManagerSubtasksController : ControllerBase
{
    private readonly DBContext _context;

    public ManagerSubtasksController(DBContext context)
    {
        _context = context;
    }

    // GET: api/ManagerSubtasks/{parentTaskId}
    [HttpGet("{parentTaskId}")]
    public async Task<ActionResult<IEnumerable<TaskEntity>>> GetSubtasks(int parentTaskId)
    {
        return await _context.Tasks
            .Include(t => t.AssignedToNavigation)
            .Include(t => t.AssignedByNavigation)
            .Where(t => t.ParentTaskId == parentTaskId && t.IsDeleted != true)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<TaskEntity>> PostSubtask(TaskEntity subtask)
    {
        subtask.CreatedAt = DateTime.Now;
        subtask.IsDeleted = false;
        subtask.Status ??= "pending";

        if (subtask.AssignedBy == null)
        {
            return BadRequest("Thiếu thông tin người giao.");
        }

        // ✅ Gán DepartmentId từ manager
        var manager = await _context.Users.FindAsync(subtask.AssignedBy);
        if (manager != null && manager.DepartmentId != null)
        {
            subtask.DepartmentId = manager.DepartmentId;
        }

        _context.Tasks.Add(subtask);
        await _context.SaveChangesAsync();

        // Gửi thông báo cho người được giao
        if (subtask.AssignedTo != null)
        {
            var assignee = await _context.Users.FindAsync(subtask.AssignedTo);
            if (assignee != null)
            {
                var notification = new Notification
                {
                    UserId = assignee.UserId,
                    Message = $"Bạn vừa được giao công việc: \"{subtask.TaskName}\"",
                    IsRead = false,
                    CreatedAt = DateTime.Now
                };

                _context.Notifications.Add(notification);
                await _context.SaveChangesAsync();
            }
        }

        // ✅ Cập nhật trạng thái task cha nếu cần
        if (subtask.ParentTaskId != null)
        {
            var parentTask = await _context.Tasks.FindAsync(subtask.ParentTaskId);
            if (parentTask != null && parentTask.Status == "pending")
            {
                parentTask.Status = "in_progress";
                _context.Tasks.Update(parentTask);
                await _context.SaveChangesAsync();
            }
        }

        return CreatedAtAction(nameof(GetSubtasks), new { parentTaskId = subtask.ParentTaskId }, subtask);
    }

    // PUT: api/ManagerSubtasks/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> PutSubtask(int id, TaskEntity subtask)
    {
        if (id != subtask.TaskId)
        {
            return BadRequest();
        }

        var existingTask = await _context.Tasks.FirstOrDefaultAsync(t => t.TaskId == id);
        if (existingTask == null)
        {
            return NotFound();
        }

        // Nếu frontend không truyền người giao, giữ lại người giao cũ
        if (subtask.AssignedBy == null)
        {
            subtask.AssignedBy = existingTask.AssignedBy;
        }

        // ✅ Cập nhật từng trường cần thiết
        existingTask.TaskName = subtask.TaskName;
        existingTask.Description = subtask.Description;
        existingTask.Status = subtask.Status;
        existingTask.DueDate = subtask.DueDate;
        existingTask.AssignedTo = subtask.AssignedTo;
        existingTask.AssignedBy = subtask.AssignedBy;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!_context.Tasks.Any(t => t.TaskId == id))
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

    // DELETE: api/ManagerSubtasks/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSubtask(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null)
        {
            return NotFound();
        }

        task.IsDeleted = true;
        _context.Entry(task).State = EntityState.Modified;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("GetEmployeesByManager/{managerId}")]
    public IActionResult GetEmployeesByManager(int managerId)
    {
        // Lấy phòng ban của người trưởng phòng
        var departmentId = _context.Users
            .Where(u => u.UserId == managerId)
            .Select(u => u.DepartmentId)
            .FirstOrDefault();

        if (departmentId == null)
        {
            return BadRequest("Không tìm thấy phòng ban.");
        }

        // Trả về danh sách nhân viên trong cùng phòng ban
        var employees = _context.Users
            .Where(u => u.DepartmentId == departmentId && u.RoleId == 4 && u.IsDeleted == false && u.IsActive == true)
            .Select(u => new {
                userId = u.UserId,
                fullName = u.FullName
            })
            .ToList();

        return Ok(employees);
    }

    [HttpGet("assigned-to-manager/{managerId}")]
    public async Task<IActionResult> GetTasksAssignedToManager(int managerId)
    {
        var tasks = await _context.Tasks
            .Where(t => t.AssignedTo == managerId && t.IsDeleted == false)
            .Select(t => new {
                t.TaskId,
                t.TaskName
            })
            .ToListAsync();

        return Ok(tasks);
    }
}
