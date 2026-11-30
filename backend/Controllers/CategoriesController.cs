using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly CategoryService _service;

    public CategoriesController(CategoryService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool activeOnly = false)
    {
        var categories = await _service.GetAllAsync(activeOnly);
        return Ok(new { success = true, data = categories });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var category = await _service.GetByIdAsync(id);
        if (category == null) return NotFound(new { success = false, message = "القسم غير موجود" });
        return Ok(new { success = true, data = category });
    }

    [HttpPost, Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CategoryRequest req)
    {
        var category = await _service.CreateAsync(req.Name, req.Description);
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, new { success = true, data = category });
    }

    [HttpPut("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] CategoryUpdateRequest req)
    {
        var category = await _service.UpdateAsync(id, req.Name, req.Description, req.IsActive, req.SortOrder);
        return Ok(new { success = true, data = category });
    }

    [HttpDelete("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return Ok(new { success = true, message = "تم حذف القسم بنجاح" });
    }
}

public record CategoryRequest(string Name, string? Description);
public record CategoryUpdateRequest(string Name, string? Description, bool IsActive, int SortOrder);
