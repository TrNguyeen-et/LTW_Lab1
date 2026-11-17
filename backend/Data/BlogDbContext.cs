using DevBlog.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Data;

public class BlogDbContext(DbContextOptions<BlogDbContext> options) : DbContext(options)
{
    public DbSet<BlogPost> Posts => Set<BlogPost>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Comment> Comments => Set<Comment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>().HasIndex(x => x.Email).IsUnique();
        modelBuilder.Entity<BlogPost>().HasMany(x => x.Comments).WithOne()
            .HasForeignKey(x => x.PostId).OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Key = "frontend", Name = "FRONTEND & REACT", Icon = "⚛️" },
            new Category { Id = 2, Key = "backend", Name = "BACKEND & NODEJS", Icon = "🟢" },
            new Category { Id = 3, Key = "ai-data", Name = "AI & MACHINE LEARNING", Icon = "🤖" },
            new Category { Id = 4, Key = "devops", Name = "DEVOPS & DOCKER", Icon = "🐳" },
            new Category { Id = 5, Key = "career", Name = "CAREER & MINDSET", Icon = "🚀" });
    }
}
