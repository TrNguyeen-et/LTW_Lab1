using System.ComponentModel.DataAnnotations;

namespace DevBlog.Api.Models;

public class BlogPost
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    [MaxLength(500)] public string Slug { get; set; } = "";
    [MaxLength(1000)] public string Excerpt { get; set; } = "";
    public string Content { get; set; } = "";
    [MaxLength(50)] public string Category { get; set; } = "";
    [MaxLength(100)] public string CategoryName { get; set; } = "";
    [MaxLength(150)] public string AuthorName { get; set; } = "";
    [MaxLength(500)] public string AuthorAvatar { get; set; } = "";
    [MaxLength(100)] public string AuthorRole { get; set; } = "";
    [MaxLength(1000)] public string CoverImage { get; set; } = "";
    public DateTime PublishedDate { get; set; } = DateTime.UtcNow;
    public string ReadTime { get; set; } = "5 min read";
    public int Views { get; set; }
    public int Likes { get; set; }
    public string Status { get; set; } = "published";
    public bool Featured { get; set; }
    public List<Comment> Comments { get; set; } = [];
}
