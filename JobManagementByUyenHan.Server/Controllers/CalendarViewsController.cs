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
    public class CalendarViewsController : ControllerBase
    {
        private readonly DBContext _context;

        public CalendarViewsController(DBContext context)
        {
            _context = context;
        }

        // GET: api/CalendarViews
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CalendarView>>> GetCalendarViews()
        {
            return await _context.CalendarViews
                .Include(cv => cv.Task)
                .ToListAsync();
        }

        // GET: api/CalendarViews/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CalendarView>> GetCalendarView(int id)
        {
            var calendarView = await _context.CalendarViews.FindAsync(id);

            if (calendarView == null)
            {
                return NotFound();
            }

            return calendarView;
        }

        // PUT: api/CalendarViews/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCalendarView(int id, CalendarView calendarView)
        {
            if (id != calendarView.CalendarId)
            {
                return BadRequest();
            }

            _context.Entry(calendarView).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!CalendarViewExists(id))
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

        // POST: api/CalendarViews
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<CalendarView>> PostCalendarView(CalendarView calendarView)
        {
            _context.CalendarViews.Add(calendarView);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetCalendarView", new { id = calendarView.CalendarId }, calendarView);
        }

        // DELETE: api/CalendarViews/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCalendarView(int id)
        {
            var calendarView = await _context.CalendarViews.FindAsync(id);
            if (calendarView == null)
            {
                return NotFound();
            }

            _context.CalendarViews.Remove(calendarView);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        // GET: api/CalendarViews/ByUser/5
        [HttpGet("ByUser/{userId}")]
        public async Task<ActionResult<IEnumerable<CalendarView>>> GetCalendarViewsByUser(int userId)
        {
            var calendarViews = await _context.CalendarViews
                .Include(cv => cv.Task)
                .Where(cv => cv.Task != null && cv.Task.AssignedTo == userId)
                .ToListAsync();

            return calendarViews;
        }

        private bool CalendarViewExists(int id)
        {
            return _context.CalendarViews.Any(e => e.CalendarId == id);
        }
    }
}
