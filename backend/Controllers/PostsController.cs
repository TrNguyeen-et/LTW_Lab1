using DevBlog.Api.Data;
using DevBlog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Controllers;

[ApiController, Route("api/posts")]
public class PostsController(BlogDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll() => Ok(await db.Posts.Include(p => p.Comments).OrderByDescending(p => p.PublishedDate).ToListAsync());
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => await db.Posts.Include(p => p.Comments).FirstOrDefaultAsync(p => p.Id == id) is { } post ? Ok(post) : NotFound();
    [HttpPost] public async Task<IActionResult> Create(BlogPost post) { post.Id = 0; db.Posts.Add(post); await db.SaveChangesAsync(); return CreatedAtAction(nameof(Get), new { id = post.Id }, post); }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, BlogPost input) { var post = await db.Posts.FindAsync(id); if (post is null) return NotFound(); db.Entry(post).CurrentValues.SetValues(input); post.Id = id; await db.SaveChangesAsync(); return NoContent(); }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { var post = await db.Posts.FindAsync(id); if (post is null) return NotFound(); db.Posts.Remove(post); await db.SaveChangesAsync(); return NoContent(); }
}
