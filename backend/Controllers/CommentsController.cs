using DevBlog.Api.Data;
using DevBlog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DevBlog.Api.Controllers;

[ApiController, Route("api/posts/{postId:int}/comments")]
public class CommentsController(BlogDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> GetAll(int postId) => !await db.Posts.AnyAsync(p => p.Id == postId) ? NotFound() : Ok(await db.Comments.Where(c => c.PostId == postId).OrderByDescending(c => c.Date).ToListAsync());
    [HttpPost] public async Task<IActionResult> Create(int postId, Comment comment) { if (!await db.Posts.AnyAsync(p => p.Id == postId)) return NotFound(); comment.Id=0; comment.PostId=postId; db.Comments.Add(comment); await db.SaveChangesAsync(); return CreatedAtAction(nameof(GetAll), new { postId }, comment); }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int postId, int id, Comment input) { var c=await db.Comments.FirstOrDefaultAsync(x=>x.PostId==postId&&x.Id==id);if(c is null)return NotFound();c.Content=input.Content;c.Author=input.Author;c.Avatar=input.Avatar;await db.SaveChangesAsync();return NoContent(); }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int postId, int id) { var c=await db.Comments.FirstOrDefaultAsync(x=>x.PostId==postId&&x.Id==id);if(c is null)return NotFound();db.Comments.Remove(c);await db.SaveChangesAsync();return NoContent(); }
}
