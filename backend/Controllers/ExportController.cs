using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ExportController : ControllerBase
{
    private readonly ExcelService _excel;

    public ExportController(ExcelService excel) => _excel = excel;

    [HttpGet("orders")]
    public async Task<IActionResult> ExportOrders(
        [FromQuery] string? status = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] string? agentCode = null)
    {
        var bytes = await _excel.ExportOrdersAsync(status, from, to, agentCode);
        var fileName = $"الطلبات_{DateTime.Now:yyyyMMdd}.xlsx";
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    [HttpGet("products")]
    public async Task<IActionResult> ExportProducts([FromQuery] int? categoryId = null)
    {
        var bytes = await _excel.ExportProductsAsync(categoryId);
        var fileName = $"المنتجات_{DateTime.Now:yyyyMMdd}.xlsx";
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    [HttpGet("customers")]
    public async Task<IActionResult> ExportCustomers()
    {
        var bytes = await _excel.ExportCustomersAsync();
        var fileName = $"العملاء_{DateTime.Now:yyyyMMdd}.xlsx";
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    [HttpGet("agents")]
    public async Task<IActionResult> ExportAgents()
    {
        var bytes = await _excel.ExportAgentsAsync();
        var fileName = $"المندوبون_{DateTime.Now:yyyyMMdd}.xlsx";
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }
}
