using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class CustomerService
{
    private readonly AppDbContext _db;

    public CustomerService(AppDbContext db) => _db = db;

    public async Task<(List<Customer> Items, int Total)> GetPagedAsync(int page = 1, int pageSize = 20, string? search = null)
    {
        var query = _db.Customers.Include(c => c.User).AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.Name.Contains(search) || c.Phone.Contains(search));

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public async Task<Customer?> GetByIdAsync(int id) =>
        await _db.Customers.Include(c => c.User).Include(c => c.Orders).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<object> GetStatsAsync(int customerId)
    {
        var orders = await _db.Orders.Where(o => o.CustomerId == customerId).ToListAsync();
        return new
        {
            totalOrders = orders.Count,
            completedOrders = orders.Count(o => o.Status == "Completed"),
            cancelledOrders = orders.Count(o => o.Status == "Cancelled"),
            totalSpent = orders.Where(o => o.Status == "Completed").Sum(o => o.Total)
        };
    }
}
