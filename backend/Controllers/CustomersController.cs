using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CustomersController : ControllerBase
{
    private readonly CustomerService _service;

    public CustomersController(CustomerService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null)
    {
        var (items, total) = await _service.GetPagedAsync(page, pageSize, search);
        return Ok(new
        {
            success = true,
            data = items,
            pagination = new { page, pageSize, total, totalPages = (int)Math.Ceiling((double)total / pageSize) }
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var customer = await _service.GetByIdAsync(id);
        if (customer == null) return NotFound(new { success = false, message = "العميل غير موجود" });
        return Ok(new { success = true, data = customer });
    }

    [HttpGet("{id}/stats")]
    public async Task<IActionResult> GetStats(int id)
    {
        var stats = await _service.GetStatsAsync(id);
        return Ok(new { success = true, data = stats });
    }
}
