using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using System.Text;
using DevBlog.Api.Data;
using DevBlog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Controllers;

public record RegisterRequest(
    [Required(ErrorMessage = "Email là bắt buộc"), EmailAddress(ErrorMessage = "Email không hợp lệ")] string Email,
    [Required(ErrorMessage = "Mật khẩu là bắt buộc"), MinLength(6, ErrorMessage = "Mật khẩu phải có ít nhất 6 ký tự")] string Password,
    string? Name = null,
    int? BirthYear = null,
    string? Phone = null,
    string? Address = null
);

public record LoginRequest(
    [Required(ErrorMessage = "Email là bắt buộc"), EmailAddress(ErrorMessage = "Email không hợp lệ")] string Email,
    [Required(ErrorMessage = "Mật khẩu là bắt buộc")] string Password
);

public record ChangePasswordRequest(
    int UserId,
    [Required(ErrorMessage = "Mật khẩu hiện tại là bắt buộc")] string CurrentPassword,
    [Required(ErrorMessage = "Mật khẩu mới là bắt buộc"), MinLength(6, ErrorMessage = "Mật khẩu mới phải có ít nhất 6 ký tự")] string NewPassword
);

[ApiController, Route("api/auth")]
public class AuthController(BlogDbContext db) : ControllerBase
{
    private static object PublicUser(AppUser u) => new
    {
        u.Id,
        u.Username,
        u.Name,
        u.Email,
        u.Role,
        BirthYear = u.BirthYear.ToString(),
        u.Phone,
        u.Address,
        u.Avatar
    };

    private static string HashPassword(string value) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value)));

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest input)
    {
        var normalizedEmail = input.Email.Trim().ToLowerInvariant();

        if (await db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail))
            return Conflict(new { message = "Email này đã được đăng ký trong hệ thống!" });

        var displayName = string.IsNullOrWhiteSpace(input.Name)
            ? normalizedEmail.Split('@')[0]
            : input.Name.Trim();

        var user = new AppUser
        {
            Username = normalizedEmail.Split('@')[0],
            Name = displayName,
            Email = normalizedEmail,
            PasswordHash = HashPassword(input.Password),
            Role = "user",
            BirthYear = input.BirthYear ?? 2000,
            Phone = input.Phone?.Trim() ?? "",
            Address = input.Address?.Trim() ?? "",
            Avatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Created($"/api/users/{user.Id}", new
        {
            message = "Đăng ký tài khoản thành công!",
            user = PublicUser(user)
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest input)
    {
        var normalizedEmail = input.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

        if (user is null || user.PasswordHash != HashPassword(input.Password))
            return Unauthorized(new { message = "Email hoặc mật khẩu không chính xác!" });

        return Ok(new
        {
            message = "Đăng nhập thành công!",
            user = PublicUser(user)
        });
    }

    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest input)
    {
        var user = await db.Users.FindAsync(input.UserId);
        if (user is null)
            return NotFound(new { message = "Không tìm thấy tài khoản!" });

        if (user.PasswordHash != HashPassword(input.CurrentPassword))
            return BadRequest(new { message = "Mật khẩu hiện tại không chính xác!" });

        user.PasswordHash = HashPassword(input.NewPassword);
        await db.SaveChangesAsync();

        return Ok(new { message = "Đổi mật khẩu thành công!" });
    }
}
