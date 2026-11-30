using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SettingsController : ControllerBase
{
    private readonly SettingService _service;

    public SettingsController(SettingService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var settings = await _service.GetAllAsync();
        // نُخفي أي بيانات حساسة
        settings.Remove("JwtSecret");
        return Ok(new { success = true, data = settings });
    }

    [HttpPut, Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateMany([FromBody] Dictionary<string, string?> values)
    {
        await _service.SetManyAsync(values);
        return Ok(new { success = true, message = "تم حفظ الإعدادات" });
    }
}
