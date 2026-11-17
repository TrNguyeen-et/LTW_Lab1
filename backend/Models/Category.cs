using System.ComponentModel.DataAnnotations;

namespace DevBlog.Api.Models;

public class Category
{
    public int Id { get; set; }
    [Required, MaxLength(50)] public string Key { get; set; } = "";
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    [MaxLength(20)] public string Icon { get; set; } = "📁";
}
