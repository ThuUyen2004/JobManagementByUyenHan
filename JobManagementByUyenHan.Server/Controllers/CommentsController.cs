using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using TaskModel = JobManagementByUyenHan.Server.Models.Task;


namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CommentsController : ControllerBase
    {
        private readonly DBContext _context;

        public CommentsController(DBContext context)
        {
            _context = context;
        }

        // ✅ API lấy tất cả comment
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Comment>>> GetComments()
        {
            return await _context.Comments
                .Include(c => c.User)
                .Include(c => c.Task) // Nếu bạn muốn lấy luôn thông tin Task kèm theo
                .ToListAsync();
        }

        // ✅ API lấy tất cả Task cho dropdown
        [HttpGet("tasks")]
        public async Task<ActionResult<IEnumerable<TaskModel>>> GetAllTasks()
        {
            return await _context.Tasks.ToListAsync();
        }

        // ✅ API thêm comment mới
        [HttpPost]
        public async Task<ActionResult<Comment>> PostComment(Comment comment)
        {
            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetComments), new { id = comment.CommentId }, comment);
        }

        // (Tùy chọn) API xóa comment
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteComment(int id)
        {
            var comment = await _context.Comments.FindAsync(id);
            if (comment == null)
            {
                return NotFound();
            }

            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
