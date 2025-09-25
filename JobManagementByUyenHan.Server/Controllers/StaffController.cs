// StaffController.cs
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobManagementByUyenHan.Server.Models;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StaffController : ControllerBase
    {
        private readonly DBContext _context;

        public StaffController(DBContext context)
        {
            _context = context;
        }

        // GET: api/Staff
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            return await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Department)
                .Where(u => u.IsDeleted == false || u.IsDeleted == null)
                .ToListAsync();
        }

        // GET: api/Staff/5
        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Department)
                .FirstOrDefaultAsync(u => u.UserId == id);

            if (user == null)
            {
                return NotFound("Không tìm thấy người dùng.");
            }

            return user;
        }

        // POST: api/Staff
        [HttpPost]
        public async Task<ActionResult<User>> PostUser(User user)
        {
            if (string.IsNullOrWhiteSpace(user.Email))
                return BadRequest("Email không được để trống.");
            if (string.IsNullOrWhiteSpace(user.EmployeeCode))
                return BadRequest("Mã nhân viên không được để trống.");

            var emailExists = await _context.Users.AnyAsync(u =>
                u.Email.ToLower() == user.Email.ToLower());
            if (emailExists)
                return BadRequest("Email đã tồn tại.");

            var codeExists = await _context.Users.AnyAsync(u =>
                u.EmployeeCode.ToLower() == user.EmployeeCode.ToLower());
            if (codeExists)
                return BadRequest("Mã nhân viên đã tồn tại.");

            if (user.RoleId == 3)
            {
                var hasLeader = await _context.Users.AnyAsync(u =>
                    u.RoleId == 3 &&
                    u.DepartmentId == user.DepartmentId &&
                    u.IsDeleted == false &&
                    (u.IsActive == true || u.IsActive == null));
                if (hasLeader)
                    return BadRequest("Phòng ban này đã có trưởng phòng đang hoạt động hoặc chưa rõ trạng thái.");
            }

            user.CreatedAt = DateTime.Now;
            user.IsDeleted = false;
            user.IsActive = user.IsActive ?? true;
            user.Role = null;
            user.Department = null;

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetUser", new { id = user.UserId }, user);
        }

        // DELETE: api/Staff/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound("Không tìm thấy người dùng.");
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok("Xoá người dùng thành công.");
        }

        private bool UserExists(int id)
        {
            return _context.Users.Any(e => e.UserId == id);
        }
    }
}
