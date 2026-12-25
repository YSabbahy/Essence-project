using System.ComponentModel.DataAnnotations;
using Essence.Api.Data;
using Essence.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Essence.Api.Controllers;

public class NewsletterRequest
{
    [Required, EmailAddress]
    public string Email { get; set; } = "";
}

[ApiController]
[Route("api/[controller]")]
public class NewsletterController : ControllerBase
{
    private readonly AppDbContext _db;

    public NewsletterController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Subscribe(NewsletterRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (!await _db.NewsletterSubscribers.AnyAsync(s => s.Email == email))
        {
            _db.NewsletterSubscribers.Add(new NewsletterSubscriber { Email = email });
            await _db.SaveChangesAsync();
        }

        return Ok();
    }
}
