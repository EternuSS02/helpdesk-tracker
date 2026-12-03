using Helpdesk.Api.Data;
using Helpdesk.Api.Dtos;
using Helpdesk.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/stats")]
public class StatsController(HelpdeskDbContext db, IMemoryCache cache) : ControllerBase
{
    public const string CacheKey = "stats";

    [HttpGet]
    public async Task<StatsDto> Get()
    {
        var stats = await cache.GetOrCreateAsync(CacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(60);
            return await ComputeStats();
        });

        return stats!;
    }

    private async Task<StatsDto> ComputeStats()
    {
        var closedStatuses = new[] { RequestStatus.Resolved, RequestStatus.Closed };
        var weekAgo = DateTime.UtcNow.AddDays(-7);

        var total = await db.Requests.CountAsync();
        var open = await db.Requests.CountAsync(r => !closedStatuses.Contains(r.Status));
        var closedLast7Days = await db.Requests.CountAsync(r => r.ClosedAt != null && r.ClosedAt >= weekAgo);

        var byStatus = await db.Requests
            .GroupBy(r => r.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status.ToString(), x => x.Count);

        var byCategory = await db.Requests
            .GroupBy(r => r.Category)
            .Select(g => new { Category = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Category.ToString(), x => x.Count);

        var closed = await db.Requests
            .Where(r => r.ClosedAt != null)
            .Select(r => new { r.CreatedAt, r.ClosedAt })
            .ToListAsync();

        double? averageHoursToClose = closed.Count == 0
            ? null
            : closed.Average(r => (r.ClosedAt!.Value - r.CreatedAt).TotalHours);

        return new StatsDto(total, open, closedLast7Days, averageHoursToClose, byStatus, byCategory);
    }
}