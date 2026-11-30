using Microsoft.AspNetCore.Mvc;
using AtourNajd.API.Services;

namespace AtourNajd.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var (success, token, error, user) = await _auth.LoginAsync(req.Email, req.Password);
        if (!success) return Unauthorized(new { success = false, message = error });

        return Ok(new
        {
            success = true,
            token,
            user = new { user!.Id, user.Name, user.Email, user.Role }
        });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var (success, error, user) = await _auth.RegisterAsync(req.Name, req.Email, req.Password);
        if (!success) return BadRequest(new { success = false, message = error });

        var (_, token, _, _) = await _auth.LoginAsync(req.Email, req.Password);
        return Ok(new
        {
            success = true,
            token,
            user = new { user!.Id, user.Name, user.Email, user.Role }
        });
    }
}

public record LoginRequest(string Email, string Password);
public record RegisterRequest(string Name, string Email, string Password);
