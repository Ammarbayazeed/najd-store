using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class InventoryController : ControllerBase
{
    private readonly InventoryService _service;

    public InventoryController(InventoryService service) => _service = service;

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock()
    {
        var items = await _service.GetLowStockAsync();
        return Ok(new { success = true, data = items });
    }

    [HttpPatch("{productId}/adjust")]
    public async Task<IActionResult> Adjust(int productId, [FromBody] AdjustRequest req)
    {
        var adminId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _service.AdjustAsync(productId, req.NewQty, req.Reason, adminId);
        return Ok(new { success = true, message = "تم تحديث المخزون" });
    }
}

public record AdjustRequest(int NewQty, string Reason);
