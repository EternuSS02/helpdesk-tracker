using Helpdesk.Api.Data;
using Helpdesk.Api.Dtos;
using Helpdesk.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace  Helpdesk.Api.Controllers;

[ApiController]
[Route("api/requests")]
public class RequestsController(HelpdeskDbContext db, IMemoryCache cache) : ControllerBase
{
    [HttpGet]
    public async Task<List<RequestSummaryDto>> GetAll([FromQuery] RequestStatus? status)
    {
        var query = db.Requests.AsQueryable();

        if (status is not null)
        {
            query = query.Where(r => r.Status == status);
        }

        return await query
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new RequestSummaryDto(
                r.Id, r.Title, r.Category, r.Priority, r.Status, r.RequestedBy, r.CreatedAt, r.ClosedAt
            ))
            .ToListAsync();
    }
    [HttpGet("{id:int}")]
    public async Task<ActionResult<RequestDetailDto>> GetById(int id)
    {
        var r = await db.Requests
            .Include(x => x.Comments)
            .Include(x => x.History)
            .FirstOrDefaultAsync(x => x.Id == id);

            if (r is null) return NotFound();

            return new RequestDetailDto(
                r.Id, r.Title, r.Description, r.Category, r.Priority, r.Status, r.RequestedBy, r.CreatedAt, r.ClosedAt,
                r.Comments.OrderBy(c => c.CreatedAt)
                    .Select(c => new CommentDto(c.Id, c.Author, c.Body, c.CreatedAt)).ToList(),
                r.History.OrderBy(h => h.ChangedAt)
                    .Select(h => new StatusChangeDto(h.From, h.To, h.ChangedBy, h.ChangedAt)).ToList());
    }

    [HttpPost]
    public async Task<ActionResult<RequestSummaryDto>> Create(CreateRequestDto dto)
    {
        var request = new Request
        {
            Title = dto.Title,
            Description = dto.Description,
            Category = dto.Category,
            Priority = dto.Priority,
            RequestedBy = dto.RequestedBy,
        };

        db.Requests.Add(request);
        await db.SaveChangesAsync();
        cache.Remove(StatsController.CacheKey);

        var result = new RequestSummaryDto(
            request.Id, request.Title, request.Category, request.Priority, request.Status, request.RequestedBy, request.CreatedAt, request.ClosedAt);
        return CreatedAtAction(nameof(GetById), new {id = request.Id}, result);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> ChangeStatus(int id, ChangeStatusDto dto)
    {
        var request = await db.Requests.FindAsync(id);
        if (request is null) return NotFound();
        if (request.Status == dto.Status) return BadRequest("Request already has this status");

        db.StatusChanges.Add(new StatusChange
        {
            RequestId = id,
            From = request.Status,
            To = dto.Status,
            ChangedBy = dto.ChangedBy,
        });

        request.Status = dto.Status;

        if (dto.Status is RequestStatus.Resolved or RequestStatus.Closed)
            request.ClosedAt ??= DateTime.UtcNow;  // first time setting
        else
            request.ClosedAt = null;  // reopening

        await db.SaveChangesAsync();
        cache.Remove(StatsController.CacheKey);
        return NoContent();
    }

    [HttpPost("{id:int}/comments")]
    public async Task<ActionResult<CommentDto>> AddComment(int id, AddCommentDto dto)
    {
        if (!await db.Requests.AnyAsync(r => r.Id == id)) return NotFound();

        var comment = new Comment {
            RequestId = id,
            Author = dto.Author,
            Body = dto.Body
        };
        db.Comments.Add(comment);
        await db.SaveChangesAsync();

        return new CommentDto(comment.Id, comment.Author, comment.Body, comment.CreatedAt);
    }
    
}
