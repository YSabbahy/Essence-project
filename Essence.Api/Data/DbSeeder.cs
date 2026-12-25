using Essence.Api.Models;

namespace Essence.Api.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Products.Any()) return;

        db.Products.AddRange(
            new Product { Name = "Midnight Oud", Price = 180.00m, OldPrice = null, ImageUrl = "images/men-01.webp", Category = "Men" },
            new Product { Name = "Golden Amber", Price = 178.50m, OldPrice = 210.00m, ImageUrl = "images/men-02.webp", Category = "Men" },
            new Product { Name = "Velvet Rose", Price = 195.00m, OldPrice = null, ImageUrl = "images/men-03.webp", Category = "Men" },
            new Product { Name = "Dark Incense", Price = 200.00m, OldPrice = 250.00m, ImageUrl = "images/men-04.webp", Category = "Men" },
            new Product { Name = "Noir Musk", Price = 165.00m, OldPrice = null, ImageUrl = "images/men-05.webp", Category = "Men" },
            new Product { Name = "Saffron Bloom", Price = 202.50m, OldPrice = 225.00m, ImageUrl = "images/men-06.webp", Category = "Men" },
            new Product { Name = "Ember Wood", Price = 240.00m, OldPrice = null, ImageUrl = "images/men-07.webp", Category = "Men" },
            new Product { Name = "White Oud", Price = 206.25m, OldPrice = 275.00m, ImageUrl = "images/men-08.webp", Category = "Men" },
            new Product { Name = "Suede Vetiver", Price = 215.00m, OldPrice = null, ImageUrl = "images/men-09.webp", Category = "Men" },
            new Product { Name = "Rose Élixir", Price = 161.50m, OldPrice = 190.00m, ImageUrl = "images/women/women-01.webp", Category = "Women" },
            new Product { Name = "Iris Silk", Price = 175.00m, OldPrice = null, ImageUrl = "images/women/women-02.webp", Category = "Women" },
            new Product { Name = "Jasmine Veil", Price = 164.00m, OldPrice = 205.00m, ImageUrl = "images/women/women-03.webp", Category = "Women" },
            new Product { Name = "Blush Peony", Price = 160.00m, OldPrice = null, ImageUrl = "images/women/women-04.webp", Category = "Women" },
            new Product { Name = "Amber Blossom", Price = 207.00m, OldPrice = 230.00m, ImageUrl = "images/women/women-05.webp", Category = "Women" },
            new Product { Name = "White Tuberose", Price = 185.00m, OldPrice = null, ImageUrl = "images/women/women-06.webp", Category = "Women" }
        );

        db.SaveChanges();
    }
}
