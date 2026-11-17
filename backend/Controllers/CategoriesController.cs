using DevBlog.Api.Data;
using DevBlog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Controllers;

[ApiController, Route("api/categories")]
public class CategoriesController(BlogDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await db.Categories.OrderBy(c => c.Id).ToListAsync());
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => await db.Categories.FindAsync(id) is { } item ? Ok(item) : NotFound();
    [HttpPost] public async Task<IActionResult> Create(Category item) { item.Id = 0; db.Categories.Add(item); await db.SaveChangesAsync(); return CreatedAtAction(nameof(Get), new { id = item.Id }, item); }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, Category input) { var item = await db.Categories.FindAsync(id); if (item is null) return NotFound(); item.Key = input.Key; item.Name = input.Name; item.Icon = input.Icon; await db.SaveChangesAsync(); return NoContent(); }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { var item = await db.Categories.FindAsync(id); if (item is null) return NotFound(); db.Categories.Remove(item); await db.SaveChangesAsync(); return NoContent(); }
}
