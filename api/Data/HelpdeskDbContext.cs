using Helpdesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Data;

public class HelpdeskDbContext(DbContextOptions<HelpdeskDbContext> options) : DbContext(options)
{
    public DbSet<Request> Requests  => Set<Request>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<StatusChange> StatusChanges => Set<StatusChange>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Request>().Property(r => r.Title).HasMaxLength(200);
        b.Entity<Request>().Property(r => r.Category).HasConversion<string>();
        b.Entity<Request>().Property(r => r.Priority).HasConversion<string>();
        b.Entity<Request>().Property(r => r.Status).HasConversion<string>();
        b.Entity<StatusChange>().Property(s => s.From).HasConversion<string>();
        b.Entity<StatusChange>().Property(s => s.To).HasConversion<string>();
    }
}