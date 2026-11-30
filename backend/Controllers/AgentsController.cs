using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AgentsController : ControllerBase
{
    private readonly AgentService _service;

    public AgentsController(AgentService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var agents = await _service.GetAllWithStatsAsync();
        return Ok(new { success = true, data = agents });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var agent = await _service.GetByIdAsync(id);
        if (agent == null) return NotFound(new { success = false, message = "المندوب غير موجود" });
        return Ok(new { success = true, data = agent });
    }

    [HttpGet("{id}/stats")]
    public async Task<IActionResult> GetStats(int id, [FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var stats = await _service.GetStatsAsync(id, from, to);
        return Ok(new { success = true, data = stats });
    }

    [HttpGet("verify/{code}")]
    [AllowAnonymous] // يستخدمه الـ Frontend للتحقق من رمز المندوب
    public async Task<IActionResult> VerifyCode(string code)
    {
        var agent = await _service.GetByCodeAsync(code);
        if (agent == null) return Ok(new { success = false, valid = false });
        return Ok(new { success = true, valid = true, agentName = agent.Name });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AgentRequest req)
    {
        var agent = await _service.CreateAsync(req.Name, req.Phone, req.Email, req.Notes);
        return Ok(new { success = true, data = agent });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] AgentUpdateRequest req)
    {
        var agent = await _service.UpdateAsync(id, req.Name, req.Phone, req.Email, req.IsActive, req.Notes);
        return Ok(new { success = true, data = agent });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return Ok(new { success = true, message = "تم حذف المندوب" });
    }
}

public record AgentRequest(string Name, string? Phone, string? Email, string? Notes);
public record AgentUpdateRequest(string Name, string? Phone, string? Email, bool IsActive, string? Notes);
