using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class InventoryService
{
    private readonly AppDbContext _db;
    private readonly ILogger<InventoryService> _logger;

    public InventoryService(AppDbContext db, ILogger<InventoryService> logger)
    {
        _db = db;
        _logger = logger;
    }

    // التحقق من توفر الكمية
    public async Task<bool> IsAvailableAsync(int productId, int qty)
    {
        var inv = await _db.Inventories.FirstOrDefaultAsync(i => i.ProductId == productId);
        return inv != null && inv.AvailableQty >= qty;
    }

    // تعديل المخزون يدوياً من لوحة الإدارة
    public async Task AdjustAsync(int productId, int newQty, string reason, int adminUserId)
    {
        var inv = await _db.Inventories.FirstOrDefaultAsync(i => i.ProductId == productId)
            ?? throw new KeyNotFoundException("لم يتم العثور على سجل المخزون");

        var qtyBefore = inv.CurrentQty;
        var diff = newQty - qtyBefore;

        inv.CurrentQty = newQty;
        inv.UpdatedAt = DateTime.UtcNow;

        var transaction = new InventoryTransaction
        {
            ProductId = productId,
            Quantity = diff,
            Type = "Adjustment",
            Reason = reason,
            UserId = adminUserId,
            QtyBefore = qtyBefore,
            QtyAfter = newQty
        };

        _db.InventoryTransactions.Add(transaction);
        await _db.SaveChangesAsync();
        _logger.LogInformation("تعديل مخزون المنتج {ProductId}: من {Before} إلى {After}", productId, qtyBefore, newQty);
    }

    // خصم المخزون عند تأكيد الطلب (عملية آمنة ومتزامنة)
    public async Task DeductForOrderAsync(int orderId, List<OrderItem> items, int? adminUserId = null)
    {
        // استخدام transaction لضمان التزامن
        await using var tx = await _db.Database.BeginTransactionAsync();
        try
        {
            foreach (var item in items)
            {
                var inv = await _db.Inventories
                    .FirstOrDefaultAsync(i => i.ProductId == item.ProductId)
                    ?? throw new InvalidOperationException($"لم يتم العثور على مخزون المنتج {item.ProductId}");

                if (inv.CurrentQty < item.Quantity)
                    throw new InvalidOperationException($"الكمية المتوفرة من {item.ProductName} غير كافية");

                var qtyBefore = inv.CurrentQty;
                inv.CurrentQty -= item.Quantity;
                inv.UpdatedAt = DateTime.UtcNow;

                _db.InventoryTransactions.Add(new InventoryTransaction
                {
                    ProductId = item.ProductId,
                    Quantity = -item.Quantity,
                    Type = "Sale",
                    Reason = $"طلب رقم {orderId}",
                    OrderId = orderId,
                    UserId = adminUserId,
                    QtyBefore = qtyBefore,
                    QtyAfter = inv.CurrentQty
                });
            }

            await _db.SaveChangesAsync();
            await tx.CommitAsync();
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }

    // إعادة المخزون عند إلغاء الطلب
    public async Task ReturnForCancelAsync(int orderId, List<OrderItem> items, int? adminUserId = null)
    {
        foreach (var item in items)
        {
            var inv = await _db.Inventories.FirstOrDefaultAsync(i => i.ProductId == item.ProductId);
            if (inv == null) continue;

            var qtyBefore = inv.CurrentQty;
            inv.CurrentQty += item.Quantity;
            inv.UpdatedAt = DateTime.UtcNow;

            _db.InventoryTransactions.Add(new InventoryTransaction
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                Type = "Return",
                Reason = $"إلغاء طلب رقم {orderId}",
                OrderId = orderId,
                UserId = adminUserId,
                QtyBefore = qtyBefore,
                QtyAfter = inv.CurrentQty
            });
        }

        await _db.SaveChangesAsync();
    }

    // المنتجات منخفضة المخزون
    public async Task<List<Inventory>> GetLowStockAsync() =>
        await _db.Inventories
            .Include(i => i.Product)
            .Where(i => i.Product!.IsActive && i.CurrentQty <= i.LowStockThreshold)
            .ToListAsync();
}
