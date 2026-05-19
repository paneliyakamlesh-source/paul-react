using Microsoft.EntityFrameworkCore;
using MoodTracker.Api.Models;

namespace MoodTracker.Api.Data;

public class MoodContext : DbContext
{
    public MoodContext(DbContextOptions<MoodContext> options) : base(options) { }

    public DbSet<MoodEntry> MoodEntries => Set<MoodEntry>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MoodEntry>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Mood).IsRequired().HasMaxLength(32);
            e.Property(x => x.Note).HasMaxLength(500);
            e.HasIndex(x => x.CreatedAt);
        });
    }
}
