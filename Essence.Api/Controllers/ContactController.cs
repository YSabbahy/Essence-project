using System.ComponentModel.DataAnnotations;
using Essence.Api.Data;
using Essence.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace Essence.Api.Controllers;

public class ContactRequest
{
    [Required, StringLength(100)]
    public string Name { get; set; } = "";

    [Required, EmailAddress]
    public string Email { get; set; } = "";

    [StringLength(50)]
    public string Subject { get; set; } = "";

    [Required, StringLength(2000)]
    public string Message { get; set; } = "";
}

[ApiController]
[Route("api/[controller]")]
public class ContactController : ControllerBase
{
    private readonly AppDbContext _db;

    public ContactController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Send(ContactRequest request)
    {
        _db.ContactMessages.Add(new ContactMessage
        {
            Name = request.Name,
            Email = request.Email,
            Subject = request.Subject,
            Message = request.Message
        });
        await _db.SaveChangesAsync();

        return Ok();
    }
}
