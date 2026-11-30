using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class CategoryService
{
    private readonly AppDbContext _db;

    public CategoryService(AppDbContext db) => _db = db;

    public async Task<List<Category>> GetAllAsync(bool activeOnly = false)
    {
        var query = _db.Categories.AsQueryable();
        if (activeOnly) query = query.Where(c => c.IsActive);
        return await query.OrderBy(c => c.SortOrder).ThenBy(c => c.Name).ToListAsync();
    }

    public async Task<Category?> GetByIdAsync(int id) =>
        await _db.Categories.Include(c => c.Products).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<Category> CreateAsync(string name, string? description)
    {
        var slug = GenerateSlug(name);
        // تأكد من عدم تكرار الـ slug
        var existing = await _db.Categories.AnyAsync(c => c.Slug == slug);
        if (existing) slug = slug + "-" + DateTime.UtcNow.Ticks;

        var category = new Category { Name = name, Slug = slug, Description = description };
        _db.Categories.Add(category);
        await _db.SaveChangesAsync();
        return category;
    }

    public async Task<Category> UpdateAsync(int id, string name, string? description, bool isActive, int sortOrder)
    {
        var category = await _db.Categories.FindAsync(id)
            ?? throw new KeyNotFoundException("القسم غير موجود");

        category.Name = name;
        category.Description = description;
        category.IsActive = isActive;
        category.SortOrder = sortOrder;
        await _db.SaveChangesAsync();
        return category;
    }

    public async Task DeleteAsync(int id)
    {
        var category = await _db.Categories.Include(c => c.Products).FirstOrDefaultAsync(c => c.Id == id)
            ?? throw new KeyNotFoundException("القسم غير موجود");

        if (category.Products.Any())
            throw new InvalidOperationException("لا يمكن حذف قسم يحتوي على منتجات");

        _db.Categories.Remove(category);
        await _db.SaveChangesAsync();
    }

    private static string GenerateSlug(string name)
    {
        return name.ToLower()
            .Replace(" ", "-")
            .Replace("/", "-")
            .Trim('-');
    }
}
