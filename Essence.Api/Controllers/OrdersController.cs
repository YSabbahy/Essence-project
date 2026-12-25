using System.ComponentModel.DataAnnotations;
using Essence.Api.Data;
using Essence.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace Essence.Api.Controllers;

public class OrderRequest
{
    public int ProductId { get; set; }

    [Range(1, 20)]
    public int Quantity { get; set; }

    [Required, StringLength(100)]
    public string CustomerName { get; set; } = "";

    [Required, EmailAddress]
    public string Email { get; set; } = "";

    [Required, StringLength(20, MinimumLength = 8)]
    public string Phone { get; set; } = "";

    [Required, StringLength(300)]
    public string Address { get; set; } = "";
}

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;

    public OrdersController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Create(OrderRequest request)
    {
        var product = await _db.Products.FindAsync(request.ProductId);
        if (product is null) return NotFound("Product not found.");

        var order = new Order
        {
            ProductId = product.Id,
            Quantity = request.Quantity,
            Total = product.Price * request.Quantity,
            CustomerName = request.CustomerName,
            Email = request.Email,
            Phone = request.Phone,
            Address = request.Address
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return Ok(new { order.Id, order.Total });
    }
}
