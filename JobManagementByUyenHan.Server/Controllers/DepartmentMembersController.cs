using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobManagementByUyenHan.Server.Models;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmentMembersController : ControllerBase
    {
        private readonly DBContext _context;

        public DepartmentMembersController(DBContext context)
        {
            _context = context;
        }

      
        // GET: api/DepartmentMembers/5
        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
            {
                return NotFound();
            }

            return user;
        }

        // PUT: api/DepartmentMembers/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id}")]
        public async Task<IActionResult> PutUser(int id, User user)
        {
            if (id != user.UserId)
            {
                return BadRequest();
            }

            var existingUser = await _context.Users.FindAsync(id);

            if (existingUser == null)
            {
                return NotFound();
            }

            // Chỉ cập nhật các trường được phép sửa
            existingUser.FullName = user.FullName;
            existingUser.Email = user.Email;
            existingUser.IsActive = user.IsActive;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!UserExists(id))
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

        [HttpGet]
        public async Task<IActionResult> GetDepartmentMembers([FromQuery] int managerId)
        {
            // Tìm người dùng đang đăng nhập
            var manager = await _context.Users.FirstOrDefaultAsync(u => u.UserId == managerId && u.RoleId == 3); // 3 là trưởng phòng

            if (manager == null)
            {
                return Unauthorized("Bạn không có quyền xem danh sách này.");
            }

            // Lấy danh sách nhân viên cùng phòng ban
            var users = await _context.Users
                .Include(u => u.Department)
                .Include(u => u.Role)
                .Where(u =>
                    (u.IsDeleted == false || u.IsDeleted == null) &&
                    u.RoleId == 4 && // Chỉ nhân viên
                    u.DepartmentId == manager.DepartmentId // Cùng phòng ban
                )
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    DepartmentName = u.Department.DepartmentName,
                    RoleName = u.Role.RoleName,
                    u.RoleId,
                    u.IsActive
                })
                .ToListAsync();

            return Ok(users);
        }





        // POST: api/DepartmentMembers
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<User>> PostUser(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetUser", new { id = user.UserId }, user);
        }

        // DELETE: api/DepartmentMembers/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool UserExists(int id)
        {
            return _context.Users.Any(e => e.UserId == id);
        }
    }
}
