using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ProductService _products;
    private readonly FileService _files;

    public ProductsController(ProductService products, FileService files)
    {
        _products = products;
        _files = files;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 12,
        [FromQuery] string? search = null, [FromQuery] int? categoryId = null,
        [FromQuery] decimal? minPrice = null, [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? sortBy = null, [FromQuery] bool? activeOnly = null)
    {
        bool filterActive = activeOnly ?? true;
        var (items, total) = await _products.GetPagedAsync(page, pageSize, search, categoryId, minPrice, maxPrice, sortBy, filterActive);
        return Ok(new
        {
            success = true,
            data = items,
            pagination = new { page, pageSize, total, totalPages = (int)Math.Ceiling((double)total / pageSize) }
        });
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured([FromQuery] int count = 8)
    {
        var items = await _products.GetFeaturedAsync(count);
        return Ok(new { success = true, data = items });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _products.GetByIdAsync(id);
        if (product == null) return NotFound(new { success = false, message = "المنتج غير موجود" });
        return Ok(new { success = true, data = product });
    }

    [HttpGet("{id}/similar")]
    public async Task<IActionResult> GetSimilar(int id, [FromQuery] int categoryId, [FromQuery] int count = 4)
    {
        var items = await _products.GetSimilarAsync(id, categoryId, count);
        return Ok(new { success = true, data = items });
    }

    [HttpPost, Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] ProductRequest req)
    {
        var product = await _products.CreateAsync(req.Name, req.Description, req.Price,
            req.CategoryId, req.IsActive, req.IsFeatured, req.SortOrder, req.Stock ?? 10, req.ImageUrl);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, new { success = true, data = product });
    }

    [HttpPut("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] ProductRequest req)
    {
        var product = await _products.UpdateAsync(id, req.Name, req.Description, req.Price,
            req.CategoryId, req.IsActive, req.IsFeatured, req.SortOrder, req.Stock, req.ImageUrl);
        return Ok(new { success = true, data = product });
    }

    [HttpDelete("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await _products.DeleteAsync(id);
        return Ok(new { success = true, message = "تم حذف المنتج بنجاح" });
    }

    [HttpPost("{id}/images"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> UploadImage(int id, IFormFile file, [FromQuery] bool isMain = false)
    {
        var url = await _files.SaveProductImageAsync(file);
        await _products.AddImageAsync(id, url, isMain);
        return Ok(new { success = true, imageUrl = url });
    }

    [HttpDelete("images/{imageId}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteImage(int imageId)
    {
        await _products.DeleteImageAsync(imageId);
        return Ok(new { success = true, message = "تم حذف الصورة" });
    }
}

public record ProductRequest(
    string Name, string? Description, decimal Price,
    int CategoryId, bool IsActive, bool IsFeatured, int SortOrder, int? Stock = null, string? ImageUrl = null);
