using System.Security.Cryptography;
using System.Text;
using DevBlog.Api.Data;
using DevBlog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Controllers;

public record UserInput(string Username, string Name, string Email, string Password, string Role, int BirthYear, string Phone, string Address, string Avatar);
[ApiController, Route("api/users")]
public class UsersController(BlogDbContext db) : ControllerBase
{
    private static object Public(AppUser u) => new { u.Id, u.Username, u.Name, u.Email, u.Role, u.BirthYear, u.Phone, u.Address, u.Avatar };
    private static string Hash(string value) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
    [HttpGet] public async Task<IActionResult> GetAll() => Ok((await db.Users.ToListAsync()).Select(Public));
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => await db.Users.FindAsync(id) is { } u ? Ok(Public(u)) : NotFound();
    [HttpPost] public async Task<IActionResult> Create(UserInput input) { if (await db.Users.AnyAsync(u => u.Email == input.Email)) return Conflict(new { message = "Email đã tồn tại" }); var u = new AppUser { Username=input.Username, Name=input.Name, Email=input.Email, PasswordHash=Hash(input.Password), Role=input.Role, BirthYear=input.BirthYear, Phone=input.Phone, Address=input.Address, Avatar=input.Avatar }; db.Users.Add(u); await db.SaveChangesAsync(); return CreatedAtAction(nameof(Get), new { id=u.Id }, Public(u)); }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, UserInput input) { var u=await db.Users.FindAsync(id); if(u is null)return NotFound(); u.Username=input.Username;u.Name=input.Name;u.Email=input.Email;u.Role=input.Role;u.BirthYear=input.BirthYear;u.Phone=input.Phone;u.Address=input.Address;u.Avatar=input.Avatar;if(!string.IsNullOrWhiteSpace(input.Password))u.PasswordHash=Hash(input.Password);await db.SaveChangesAsync();return NoContent(); }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { var u=await db.Users.FindAsync(id);if(u is null)return NotFound();db.Users.Remove(u);await db.SaveChangesAsync();return NoContent(); }
}
