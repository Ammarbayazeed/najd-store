using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;
using AtourNajd.API.Models;

namespace AtourNajd.API.Services;

public class OrderService
{
    private readonly AppDbContext _db;
    private readonly InventoryService _inventory;

    public OrderService(AppDbContext db, InventoryService inventory)
    {
        _db = db;
        _inventory = inventory;
    }

    public async Task<Order> CreateAsync(
        string customerName, string customerPhone, string? customerEmail,
        string city, string address, string? deliveryNotes,
        List<(int ProductId, int Quantity)> cartItems,
        string? agentCode, int? userId, string? paymentMethod = null)
    {
        // 1. التحقق من توفر جميع المنتجات
        foreach (var (productId, qty) in cartItems)
        {
            if (!await _inventory.IsAvailableAsync(productId, qty))
            {
                var product = await _db.Products.FindAsync(productId);
                throw new InvalidOperationException($"الكمية المطلوبة من المنتج «{product?.Name}» غير متوفرة");
            }
        }

        // 2. التحقق من يوزر / رمز المندوب
        Agent? agent = null;
        string? cleanedAgentCode = null;
        if (!string.IsNullOrWhiteSpace(agentCode))
        {
            cleanedAgentCode = agentCode.Trim();
            var normalizedCode = cleanedAgentCode.ToUpper();
            agent = await _db.Agents.FirstOrDefaultAsync(a =>
                a.IsActive && (a.Code.ToUpper() == normalizedCode || a.Name.ToUpper() == normalizedCode));
        }

        // 3. الحصول على بيانات المنتجات والأسعار
        var productIds = cartItems.Select(c => c.ProductId).ToList();
        var products = await _db.Products.Where(p => productIds.Contains(p.Id) && p.IsActive).ToListAsync();

        // 4. إنشاء الطلب
        var order = new Order
        {
            OrderNumber = GenerateOrderNumber(),
            City = city,
            Address = address,
            DeliveryNotes = deliveryNotes,
            AgentCode = agent?.Code ?? cleanedAgentCode,
            AgentId = agent?.Id,
            PaymentMethod = string.IsNullOrWhiteSpace(paymentMethod) ? "العمقي" : paymentMethod,
            PaymentStatus = "Pending",
            Status = "New",
            CreatedAt = DateTime.UtcNow
        };

        // ربط العميل
        if (userId.HasValue)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
            order.CustomerId = customer?.Id;
        }
        else
        {
            // ضيف — نبحث هل لديه سجل سابق
            var existingCustomer = await _db.Customers.FirstOrDefaultAsync(c => c.Phone == customerPhone);
            if (existingCustomer != null)
            {
                order.CustomerId = existingCustomer.Id;
            }
            else
            {
                // إنشاء سجل عميل جديد للضيف
                var guestCustomer = new Customer
                {
                    Name = customerName,
                    Phone = customerPhone,
                    Email = customerEmail,
                    City = city,
                    Address = address
                };
                _db.Customers.Add(guestCustomer);
                await _db.SaveChangesAsync();
                order.CustomerId = guestCustomer.Id;
            }
        }

        order.GuestName = customerName;
        order.GuestPhone = customerPhone;
        order.GuestEmail = customerEmail;

        // 5. إنشاء عناصر الطلب وحساب الإجمالي
        decimal subTotal = 0;
        foreach (var (productId, qty) in cartItems)
        {
            var product = products.First(p => p.Id == productId);
            var itemTotal = product.Price * qty;
            subTotal += itemTotal;

            order.Items.Add(new OrderItem
            {
                ProductId = productId,
                ProductName = product.Name,
                Quantity = qty,
                UnitPrice = product.Price,
                Total = itemTotal
            });
        }

        order.SubTotal = subTotal;
        order.Total = subTotal;

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return order;
    }

    public async Task<(List<Order> Items, int Total)> GetPagedAsync(
        int page = 1, int pageSize = 20,
        string? search = null, string? status = null,
        DateTime? from = null, DateTime? to = null,
        string? agentCode = null)
    {
        var query = _db.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items)
            .Include(o => o.Agent)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(o => o.OrderNumber.Contains(search)
                || (o.GuestName != null && o.GuestName.Contains(search))
                || (o.GuestPhone != null && o.GuestPhone.Contains(search)));

        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(o => o.Status == status);
        if (from.HasValue) query = query.Where(o => o.CreatedAt >= from.Value);
        if (to.HasValue) query = query.Where(o => o.CreatedAt <= to.Value.AddDays(1));
        if (!string.IsNullOrWhiteSpace(agentCode)) query = query.Where(o => o.AgentCode == agentCode);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return (items, total);
    }

    public async Task<Order?> GetByIdAsync(int id) =>
        await _db.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .Include(o => o.Agent)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task UpdateStatusAsync(int id, string newStatus, string? adminNotes, int adminUserId)
    {
        var order = await _db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id)
            ?? throw new KeyNotFoundException("الطلب غير موجود");

        var oldStatus = order.Status;

        // خصم المخزون عند الانتقال لـ "قيد التجهيز"
        if (newStatus == "Preparing" && oldStatus != "Preparing")
        {
            await _inventory.DeductForOrderAsync(order.Id, order.Items.ToList(), adminUserId);
        }

        // إعادة المخزون عند الإلغاء إذا كان قد خُصم
        if (newStatus == "Cancelled" && (oldStatus == "Preparing" || oldStatus == "OutForDelivery"))
        {
            await _inventory.ReturnForCancelAsync(order.Id, order.Items.ToList(), adminUserId);
        }

        order.Status = newStatus;
        order.UpdatedAt = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(adminNotes)) order.AdminNotes = adminNotes;

        await _db.SaveChangesAsync();
    }

    public async Task UploadPaymentProofAsync(int orderId, string proofUrl)
    {
        var order = await _db.Orders.FindAsync(orderId)
            ?? throw new KeyNotFoundException("الطلب غير موجود");

        order.PaymentProofUrl = proofUrl;
        order.PaymentStatus = "UnderReview";
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task ConfirmPaymentAsync(int orderId, int adminUserId)
    {
        var order = await _db.Orders.FindAsync(orderId)
            ?? throw new KeyNotFoundException("الطلب غير موجود");

        order.PaymentStatus = "Confirmed";
        order.Status = "Confirming";
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id, int? adminUserId = null)
    {
        var order = await _db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id)
            ?? throw new KeyNotFoundException("الطلب غير موجود");

        // إذا كان الطلب قيد التجهيز أو في الطريق، نعيد الكميات للمخزون قبل المسح
        if (order.Status == "Preparing" || order.Status == "OutForDelivery")
        {
            await _inventory.ReturnForCancelAsync(order.Id, order.Items.ToList(), adminUserId ?? 1);
        }

        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
    }

    private static string GenerateOrderNumber()
    {
        var date = DateTime.UtcNow.ToString("yyyyMMdd");
        var random = new Random().Next(1000, 9999);
        return $"NAJ-{date}-{random}";
    }
}
