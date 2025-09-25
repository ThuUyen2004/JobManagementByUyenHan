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
    public class ProjectsController : ControllerBase
    {
        private readonly DBContext _context;

        public ProjectsController(DBContext context)
        {
            _context = context;
        }

        // GET: api/Projects
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Project>>> GetProjects()
        {
            var projects = await _context.Projects
                .Include(p => p.CreatedByNavigation)
                .ToListAsync();

            foreach (var project in projects)
            {
                await UpdateProjectStatus(project.ProjectId); // 🔄 Cập nhật mỗi project
            }

            return projects;
        }


        // GET: api/Projects/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Project>> GetProject(int id)
        {
            await UpdateProjectStatus(id); // 🔄 Cập nhật trạng thái trước khi trả về

            var project = await _context.Projects
                .Include(p => p.CreatedByNavigation)
                .FirstOrDefaultAsync(p => p.ProjectId == id);

            if (project == null)
            {
                return NotFound("Không tìm thấy dự án.");
            }

            return project;
        }

        // POST: api/Projects
        [HttpPost]
        public async Task<ActionResult<Project>> PostProject(Project project)
        {
            if (string.IsNullOrWhiteSpace(project.ProjectName))
                return BadRequest("Tên dự án không được để trống.");

            if (string.IsNullOrWhiteSpace(project.Status))
                project.Status = "pending"; // giá trị mặc định nếu thiếu

            var nameExists = await _context.Projects
                .AnyAsync(p => p.ProjectName!.Trim().ToLower() == project.ProjectName!.Trim().ToLower());

            if (nameExists)
                return BadRequest("Tên dự án đã tồn tại.");

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProject), new { id = project.ProjectId }, project);
        }

        // PUT: api/Projects/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutProject(int id, Project project)
        {
            if (id != project.ProjectId)
                return BadRequest("ID không khớp.");

            if (string.IsNullOrWhiteSpace(project.ProjectName))
                return BadRequest("Tên dự án không được để trống.");

            if (string.IsNullOrWhiteSpace(project.Status))
                return BadRequest("Trạng thái không được để trống.");

            var nameExists = await _context.Projects
                .AnyAsync(p => p.ProjectId != id &&
                               p.ProjectName!.Trim().ToLower() == project.ProjectName!.Trim().ToLower());

            if (nameExists)
                return BadRequest("Tên dự án đã tồn tại.");

            _context.Entry(project).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ProjectExists(id))
                    return NotFound("Dự án không tồn tại.");
                else
                    throw;
            }

            return Ok("Cập nhật thành công.");
        }

        // DELETE: api/Projects/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProject(int id)
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return NotFound("Không tìm thấy dự án.");

            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();

            return Ok("Xóa dự án thành công.");
        }
        private async System.Threading.Tasks.Task UpdateProjectStatus(int projectId)
{
    var tasks = await _context.Tasks
        .Where(t => t.ProjectId == projectId)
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

    await _context.SaveChangesAsync();
}

        private bool ProjectExists(int id)
        {
            return _context.Projects.Any(p => p.ProjectId == id);
        }
    }
}
