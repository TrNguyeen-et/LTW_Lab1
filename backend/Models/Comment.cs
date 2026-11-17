using System.ComponentModel.DataAnnotations;

namespace DevBlog.Api.Models;

public class Comment
{
    public int Id { get; set; }
    public int PostId { get; set; }
    public int? UserId { get; set; }
    [Required, MaxLength(150)] public string Author { get; set; } = "";
    [MaxLength(500)] public string Avatar { get; set; } = "";
    [Required, MaxLength(3000)] public string Content { get; set; } = "";
    public DateTime Date { get; set; } = DateTime.UtcNow;
}
