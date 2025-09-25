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
    public class DepartmentsController : ControllerBase
    {
        private readonly DBContext _context;

        public DepartmentsController(DBContext context)
        {
            _context = context;
        }

        // GET: api/Departments
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Department>>> GetDepartments()
        {
            return await _context.Departments.ToListAsync();
        }

        // GET: api/Departments/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Department>> GetDepartment(int id)
        {
            var department = await _context.Departments.FindAsync(id);

            if (department == null)
            {
                return NotFound();
            }

            return department;
        }

        // PUT: api/Departments/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutDepartment(int id, Department department)
        {
            if (id != department.DepartmentId)
            {
                return BadRequest("ID không khớp");
            }

            if (string.IsNullOrWhiteSpace(department.DepartmentName))
            {
                return BadRequest("Tên phòng ban không được để trống.");
            }

            var nameExists = await _context.Departments
                .AnyAsync(d => d.DepartmentId != id &&
                               d.DepartmentName.ToLower().Trim() == department.DepartmentName.ToLower().Trim());

            if (nameExists)
            {
                return BadRequest("Tên phòng ban đã tồn tại.");
            }

            _context.Entry(department).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!DepartmentExists(id))
                {
                    return NotFound("Phòng ban không tồn tại.");
                }
                else
                {
                    throw;
                }
            }

            return Ok("Cập nhật thành công.");
        }

        // POST: api/Departments
        [HttpPost]
        public async Task<ActionResult<Department>> PostDepartment(Department department)
        {
            if (string.IsNullOrWhiteSpace(department.DepartmentName))
            {
                return BadRequest("Tên phòng ban không được để trống.");
            }

            var nameExists = await _context.Departments
                .AnyAsync(d => d.DepartmentName.ToLower().Trim() == department.DepartmentName.ToLower().Trim());

            if (nameExists)
            {
                return BadRequest("Tên phòng ban đã tồn tại.");
            }

            _context.Departments.Add(department);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetDepartment", new { id = department.DepartmentId }, department);
        }

        // DELETE: api/Departments/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            var department = await _context.Departments.FindAsync(id);
            if (department == null)
            {
                return NotFound("Không tìm thấy phòng ban.");
            }

            _context.Departments.Remove(department);
            await _context.SaveChangesAsync();

            return Ok("Xóa phòng ban thành công.");
        }

        private bool DepartmentExists(int id)
        {
            return _context.Departments.Any(e => e.DepartmentId == id);
        }
    }
}
