using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly OrderService _orders;
    private readonly FileService _files;

    public OrdersController(OrderService orders, FileService files)
    {
        _orders = orders;
        _files = files;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest req)
    {
        int? userId = null;
        if (User.Identity?.IsAuthenticated == true)
            userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var order = await _orders.CreateAsync(
            req.CustomerName, req.CustomerPhone, req.CustomerEmail,
            req.City, req.Address, req.DeliveryNotes,
            req.Items.Select(i => (i.ProductId, i.Quantity)).ToList(),
            req.AgentCode, userId, req.PaymentMethod);

        return Ok(new
        {
            success = true,
            message = "تم إنشاء الطلب بنجاح",
            data = new { order.Id, order.OrderNumber, order.Total, order.Status, order.AgentCode, order.PaymentMethod }
        });
    }

    [HttpGet, Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null, [FromQuery] string? status = null,
        [FromQuery] DateTime? from = null, [FromQuery] DateTime? to = null,
        [FromQuery] string? agentCode = null)
    {
        var (items, total) = await _orders.GetPagedAsync(page, pageSize, search, status, from, to, agentCode);
        return Ok(new
        {
            success = true,
            data = items,
            pagination = new { page, pageSize, total, totalPages = (int)Math.Ceiling((double)total / pageSize) }
        });
    }

    [HttpGet("{id}"), Authorize]
    public async Task<IActionResult> GetById(int id)
    {
        var order = await _orders.GetByIdAsync(id);
        if (order == null) return NotFound(new { success = false, message = "الطلب غير موجود" });
        return Ok(new { success = true, data = order });
    }

    [HttpPatch("{id}/status"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusRequest req)
    {
        var adminId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _orders.UpdateStatusAsync(id, req.Status, req.AdminNotes, adminId);
        return Ok(new { success = true, message = "تم تحديث حالة الطلب" });
    }

    [HttpPost("{id}/payment-proof")]
    public async Task<IActionResult> UploadPaymentProof(int id, IFormFile file)
    {
        var url = await _files.SavePaymentProofAsync(file);
        await _orders.UploadPaymentProofAsync(id, url);
        return Ok(new { success = true, message = "تم رفع سند الدفع بنجاح", proofUrl = url });
    }

    [HttpPost("{id}/confirm-payment"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> ConfirmPayment(int id)
    {
        var adminId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _orders.ConfirmPaymentAsync(id, adminId);
        return Ok(new { success = true, message = "تم تأكيد الدفع" });
    }

    [HttpDelete("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        int? adminId = null;
        if (User.Identity?.IsAuthenticated == true)
        {
            var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(idClaim, out var parsedId)) adminId = parsedId;
        }

        await _orders.DeleteAsync(id, adminId);
        return Ok(new { success = true, message = "تم مسح الطلب بنجاح" });
    }
}

public record CreateOrderRequest(
    string CustomerName, string CustomerPhone, string? CustomerEmail,
    string City, string Address, string? DeliveryNotes,
    List<OrderItemRequest> Items,
    string? AgentCode,
    string? PaymentMethod = null);

public record OrderItemRequest(int ProductId, int Quantity);
public record UpdateStatusRequest(string Status, string? AdminNotes);
