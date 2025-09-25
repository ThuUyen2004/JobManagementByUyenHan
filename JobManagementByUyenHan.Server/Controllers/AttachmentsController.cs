using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using JobManagementByUyenHan.Server.Models;
using TaskModel = JobManagementByUyenHan.Server.Models.Task;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AttachmentsController : ControllerBase
    {
        private readonly DBContext _context;
        private readonly IWebHostEnvironment _env;

        public AttachmentsController(DBContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Attachment>>> GetAttachments()
        {
            return await _context.Attachments
                .Include(a => a.Task)
                .Include(a => a.UploadedByNavigation)
                .ToListAsync();
        }

        [HttpGet("tasks")]
        public async Task<ActionResult<IEnumerable<TaskModel>>> GetAllTasks()
        {
            return await _context.Tasks.ToListAsync();
        }

        [HttpPost]
        public async Task<IActionResult> UploadAttachment([FromForm] int taskId, [FromForm] int uploadedBy, [FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("Không có file được tải lên.");

            var uploadsFolder = Path.Combine(_env.ContentRootPath, "Uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var attachment = new Attachment
            {
                TaskId = taskId,
                UploadedBy = uploadedBy,
                FilePath = Path.Combine("Uploads", uniqueFileName).Replace("\\", "/"),
                UploadedAt = DateTime.UtcNow
            };

            _context.Attachments.Add(attachment);
            await _context.SaveChangesAsync();

            return Ok(attachment);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAttachment(int id)
        {
            var attachment = await _context.Attachments.FindAsync(id);
            if (attachment == null)
                return NotFound();

            var fullFilePath = Path.Combine(_env.ContentRootPath, attachment.FilePath);
            if (System.IO.File.Exists(fullFilePath))
                System.IO.File.Delete(fullFilePath);

            _context.Attachments.Remove(attachment);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("download/{fileName}")]
        public IActionResult Download(string fileName)
        {
            var uploadsFolder = Path.Combine(_env.ContentRootPath, "Uploads");
            var path = Path.Combine(uploadsFolder, fileName);

            if (!System.IO.File.Exists(path))
            {
                return NotFound("File không tồn tại.");
            }

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var mimeType = extension switch
            {
                ".jpg" => "image/jpg",
                ".jfif" => "image/jfif",
                ".png" => "image/png",
                ".pdf" => "application/pdf",
                ".doc" => "application/msword",
                ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".xls" => "application/vnd.ms-excel",
                ".xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                _ => "application/octet-stream"
            };

            return PhysicalFile(path, mimeType, fileName);
        }
    }
}