using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobManagementByUyenHan.Server.Models;

// Sử dụng alias để tránh xung đột tên với System.Threading.Tasks.Task
using TaskModel = JobManagementByUyenHan.Server.Models.Task;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MyProgressController : ControllerBase
    {
        private readonly DBContext _context;

        public MyProgressController(DBContext context)
        {
            _context = context;
        }

        // Lấy danh sách công việc được giao cho người dùng
        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<TaskModel>>> GetTasksByUserId(int userId)
        {
            var tasks = await _context.Tasks
                .Include(t => t.Project)
                .Where(t => t.AssignedTo == userId)
                .ToListAsync();

            return Ok(tasks);
        }

        // Lấy chi tiết công việc theo ID
        [HttpGet("{id}")]
        public async Task<ActionResult<TaskModel>> GetTask(int id)
        {
            var task = await _context.Tasks
                .Include(t => t.Project)
                .FirstOrDefaultAsync(t => t.TaskId == id);

            if (task == null)
            {
                return NotFound();
            }

            return task;
        }

        // Cập nhật thông tin công việc
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTask(int id, TaskModel task)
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

        // Kiểm tra xem công việc có tồn tại không
        private bool TaskExists(int id)
        {
            return _context.Tasks.Any(e => e.TaskId == id);
        }
    }
}
