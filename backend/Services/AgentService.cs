using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class AgentService
{
    private readonly AppDbContext _db;

    public AgentService(AppDbContext db) => _db = db;

    public async Task<List<Agent>> GetAllAsync() =>
        await _db.Agents.OrderByDescending(a => a.CreatedAt).ToListAsync();

    public async Task<List<object>> GetAllWithStatsAsync()
    {
        var agents = await _db.Agents.OrderByDescending(a => a.CreatedAt).ToListAsync();
        var orderStats = await _db.Orders
            .Where(o => o.AgentId != null)
            .GroupBy(o => o.AgentId!.Value)
            .Select(g => new
            {
                AgentId = g.Key,
                TotalOrders = g.Count(),
                CompletedOrders = g.Count(o => o.Status == "Completed"),
                TotalSales = g.Where(o => o.Status == "Completed").Sum(o => (decimal?)o.Total) ?? 0m
            })
            .ToListAsync();

        var statsMap = orderStats.ToDictionary(s => s.AgentId);

        return agents.Select(a =>
        {
            statsMap.TryGetValue(a.Id, out var st);
            return (object)new
            {
                a.Id,
                a.Name,
                a.Phone,
                a.Email,
                a.Code,
                a.IsActive,
                a.Notes,
                a.CreatedAt,
                TotalOrders = st?.TotalOrders ?? 0,
                CompletedOrders = st?.CompletedOrders ?? 0,
                TotalSales = st?.TotalSales ?? 0m
            };
        }).ToList();
    }

    public async Task<Agent?> GetByIdAsync(int id) =>
        await _db.Agents.Include(a => a.Orders).FirstOrDefaultAsync(a => a.Id == id);

    public async Task<Agent?> GetByCodeAsync(string code)
    {
        var normalized = code.Trim().ToUpper();
        return await _db.Agents.FirstOrDefaultAsync(a =>
            a.IsActive && (a.Code.ToUpper() == normalized || a.Name.ToUpper() == normalized));
    }

    public async Task<Agent> CreateAsync(string name, string? phone, string? email, string? notes)
    {
        var code = await GenerateUniqueCodeAsync(name);
        var agent = new Agent
        {
            Name = name,
            Phone = phone,
            Email = email,
            Code = code,
            Notes = notes
        };
        _db.Agents.Add(agent);
        await _db.SaveChangesAsync();
        return agent;
    }

    public async Task<Agent> UpdateAsync(int id, string name, string? phone, string? email, bool isActive, string? notes)
    {
        var agent = await _db.Agents.FindAsync(id)
            ?? throw new KeyNotFoundException("المندوب غير موجود");

        agent.Name = name;
        agent.Phone = phone;
        agent.Email = email;
        agent.IsActive = isActive;
        agent.Notes = notes;
        await _db.SaveChangesAsync();
        return agent;
    }

    public async Task DeleteAsync(int id)
    {
        var agent = await _db.Agents.Include(a => a.Orders).FirstOrDefaultAsync(a => a.Id == id)
            ?? throw new KeyNotFoundException("المندوب غير موجود");

        if (agent.Orders.Any())
        {
            agent.IsActive = false;
            await _db.SaveChangesAsync();
            return;
        }

        _db.Agents.Remove(agent);
        await _db.SaveChangesAsync();
    }

    public async Task<object> GetStatsAsync(int agentId, DateTime? from = null, DateTime? to = null)
    {
        var query = _db.Orders.Where(o => o.AgentId == agentId);
        if (from.HasValue) query = query.Where(o => o.CreatedAt >= from.Value);
        if (to.HasValue) query = query.Where(o => o.CreatedAt <= to.Value.AddDays(1));

        var totalOrders = await query.CountAsync();
        var completedOrders = await query.Where(o => o.Status == "Completed").CountAsync();
        var cancelledOrders = await query.Where(o => o.Status == "Cancelled").CountAsync();
        var totalSales = await query.Where(o => o.Status == "Completed").SumAsync(o => o.Total);

        return new { totalOrders, completedOrders, cancelledOrders, totalSales };
    }

    private async Task<string> GenerateUniqueCodeAsync(string name)
    {
        var prefix = "NAJ";
        var count = await _db.Agents.CountAsync() + 1;
        var code = $"{prefix}{count:D2}";

        // تأكد من عدم التكرار
        while (await _db.Agents.AnyAsync(a => a.Code == code))
        {
            count++;
            code = $"{prefix}{count:D2}";
        }
        return code;
    }
}
