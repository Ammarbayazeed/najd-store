namespace AtourNajd.API.Models;

public class Inventory
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public int CurrentQty { get; set; } = 0;

    public int LowStockThreshold { get; set; } = 5; // تنبيه عند الوصول لهذا الرقم

    public int ReservedQty { get; set; } = 0; // كمية محجوزة لطلبات قيد المعالجة

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Product? Product { get; set; }

    // الكمية المتاحة فعلياً
    public int AvailableQty => CurrentQty - ReservedQty;
}
