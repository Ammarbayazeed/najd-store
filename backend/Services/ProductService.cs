using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class ProductService
{
    private readonly AppDbContext _db;

    public ProductService(AppDbContext db) => _db = db;

    public async Task<(List<Product> Items, int Total)> GetPagedAsync(
        int page = 1, int pageSize = 12,
        string? search = null, int? categoryId = null,
        decimal? minPrice = null, decimal? maxPrice = null,
        string? sortBy = null, bool activeOnly = true)
    {
        var query = _db.Products
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .AsQueryable();

        if (activeOnly) query = query.Where(p => p.IsActive);
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p => p.Name.Contains(search) || (p.Description != null && p.Description.Contains(search)));
        if (categoryId.HasValue) query = query.Where(p => p.CategoryId == categoryId.Value);
        if (minPrice.HasValue) query = query.Where(p => p.Price >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(p => p.Price <= maxPrice.Value);

        query = sortBy switch
        {
            "price_asc" => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "newest" => query.OrderByDescending(p => p.CreatedAt),
            _ => query.OrderBy(p => p.SortOrder).ThenByDescending(p => p.IsFeatured)
        };

        var total = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public async Task<List<Product>> GetFeaturedAsync(int count = 8) =>
        await _db.Products
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .Where(p => p.IsActive && p.IsFeatured)
            .OrderBy(p => p.SortOrder)
            .Take(count)
            .ToListAsync();

    public async Task<Product?> GetByIdAsync(int id) =>
        await _db.Products
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<List<Product>> GetSimilarAsync(int productId, int categoryId, int count = 4) =>
        await _db.Products
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .Where(p => p.IsActive && p.CategoryId == categoryId && p.Id != productId)
            .Take(count)
            .ToListAsync();

    public async Task<Product> CreateAsync(
        string name, string? description, decimal price,
        int categoryId, bool isActive, bool isFeatured, int sortOrder, int initialStock = 10, string? imageUrl = null)
    {
        var product = new Product
        {
            Name = name,
            Description = description,
            Price = price,
            CategoryId = categoryId,
            IsActive = isActive,
            IsFeatured = isFeatured,
            SortOrder = sortOrder
        };

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        // إنشاء سجل المخزون
        var inventory = new Inventory { ProductId = product.Id, CurrentQty = initialStock };
        _db.Inventories.Add(inventory);

        if (!string.IsNullOrWhiteSpace(imageUrl))
        {
            _db.ProductImages.Add(new ProductImage
            {
                ProductId = product.Id,
                ImageUrl = imageUrl,
                IsMain = true
            });
        }

        await _db.SaveChangesAsync();

        return product;
    }

    public async Task<Product> UpdateAsync(int id, string name, string? description,
        decimal price, int categoryId, bool isActive, bool isFeatured, int sortOrder, int? stock = null, string? imageUrl = null)
    {
        var product = await _db.Products.Include(p => p.Inventory).Include(p => p.Images).FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new KeyNotFoundException("المنتج غير موجود");

        product.Name = name;
        product.Description = description;
        product.Price = price;
        product.CategoryId = categoryId;
        product.IsActive = isActive;
        product.IsFeatured = isFeatured;
        product.SortOrder = sortOrder;
        product.UpdatedAt = DateTime.UtcNow;

        if (stock.HasValue)
        {
            if (product.Inventory != null)
            {
                product.Inventory.CurrentQty = stock.Value;
                product.Inventory.UpdatedAt = DateTime.UtcNow;
            }
            else
            {
                _db.Inventories.Add(new Inventory { ProductId = product.Id, CurrentQty = stock.Value });
            }
        }

        if (!string.IsNullOrWhiteSpace(imageUrl))
        {
            var mainImg = product.Images.FirstOrDefault(i => i.IsMain);
            if (mainImg != null)
            {
                mainImg.ImageUrl = imageUrl;
            }
            else
            {
                _db.ProductImages.Add(new ProductImage
                {
                    ProductId = product.Id,
                    ImageUrl = imageUrl,
                    IsMain = true
                });
            }
        }

        await _db.SaveChangesAsync();
        return product;
    }

    public async Task DeleteAsync(int id)
    {
        var product = await _db.Products.FindAsync(id)
            ?? throw new KeyNotFoundException("المنتج غير موجود");

        var hasOrders = await _db.OrderItems.AnyAsync(oi => oi.ProductId == id);
        if (hasOrders)
        {
            product.IsActive = false;
            await _db.SaveChangesAsync();
            return;
        }

        _db.Products.Remove(product);
        await _db.SaveChangesAsync();
    }

    public async Task AddImageAsync(int productId, string imageUrl, bool isMain)
    {
        if (isMain)
        {
            var prev = await _db.ProductImages.Where(i => i.ProductId == productId && i.IsMain).ToListAsync();
            prev.ForEach(i => i.IsMain = false);
        }

        _db.ProductImages.Add(new ProductImage
        {
            ProductId = productId,
            ImageUrl = imageUrl,
            IsMain = isMain
        });

        await _db.SaveChangesAsync();
    }

    public async Task DeleteImageAsync(int imageId)
    {
        var img = await _db.ProductImages.FindAsync(imageId)
            ?? throw new KeyNotFoundException("الصورة غير موجودة");

        _db.ProductImages.Remove(img);
        await _db.SaveChangesAsync();
    }
}
