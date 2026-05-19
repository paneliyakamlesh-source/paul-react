using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MoodTracker.Api.Data;
using MoodTracker.Api.Models;

namespace MoodTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MoodController : ControllerBase
{
    private readonly MoodContext _db;

    public MoodController(MoodContext db) => _db = db;

    [HttpPost]
    [ProducesResponseType(typeof(MoodEntry), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MoodEntry>> Create([FromBody] CreateMoodEntryDto dto)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        var entry = new MoodEntry
        {
            Mood = dto.Mood.ToLowerInvariant(),
            Note = string.IsNullOrWhiteSpace(dto.Note) ? null : dto.Note.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _db.MoodEntries.Add(entry);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetRecent), new { id = entry.Id }, entry);
    }

    [HttpGet("recent")]
    [ProducesResponseType(typeof(IEnumerable<MoodEntry>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<MoodEntry>>> GetRecent()
    {
        var entries = await _db.MoodEntries
            .OrderByDescending(e => e.CreatedAt)
            .Take(7)
            .ToListAsync();

        return Ok(entries);
    }
}
