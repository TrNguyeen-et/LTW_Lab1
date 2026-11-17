using System.ComponentModel.DataAnnotations;

namespace DevBlog.Api.Models;

public class AppUser
{
    public int Id { get; set; }
    [Required, MaxLength(100)] public string Username { get; set; } = "";
    [Required, MaxLength(150)] public string Name { get; set; } = "";
    [Required, EmailAddress, MaxLength(200)] public string Email { get; set; } = "";
    [Required] public string PasswordHash { get; set; } = "";
    [MaxLength(20)] public string Role { get; set; } = "user";
    public int BirthYear { get; set; }
    [MaxLength(30)] public string Phone { get; set; } = "";
    [MaxLength(250)] public string Address { get; set; } = "";
    [MaxLength(500)] public string Avatar { get; set; } = "";
}
