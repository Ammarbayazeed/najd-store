using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class SettingService
{
    private readonly AppDbContext _db;

    public SettingService(AppDbContext db) => _db = db;

    public async Task<Dictionary<string, string?>> GetAllAsync()
    {
        var settings = await _db.Settings.ToListAsync();
        return settings.ToDictionary(s => s.Key, s => s.Value);
    }

    public async Task<string?> GetAsync(string key)
    {
        var setting = await _db.Settings.FirstOrDefaultAsync(s => s.Key == key);
        return setting?.Value;
    }

    public async Task SetAsync(string key, string? value)
    {
        var setting = await _db.Settings.FirstOrDefaultAsync(s => s.Key == key);
        if (setting == null)
        {
            _db.Settings.Add(new Setting { Key = key, Value = value });
        }
        else
        {
            setting.Value = value;
            setting.UpdatedAt = DateTime.UtcNow;
        }
        await _db.SaveChangesAsync();
    }

    public async Task SetManyAsync(Dictionary<string, string?> values)
    {
        foreach (var (key, value) in values)
            await SetAsync(key, value);
    }
}
