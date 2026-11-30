using System.ComponentModel.DataAnnotations;

namespace AtourNajd.API.Models;

public class InventoryTransaction
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; } // موجب = إضافة، سالب = خصم

    [MaxLength(50)]
    public string Type { get; set; } = string.Empty;
    // Purchase, Sale, Return, Adjustment, Cancelled

    [MaxLength(500)]
    public string? Reason { get; set; }

    public int? OrderId { get; set; }

    public int? UserId { get; set; } // من أجرى العملية

    public int QtyBefore { get; set; }

    public int QtyAfter { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Product? Product { get; set; }
    public Order? Order { get; set; }
    public User? User { get; set; }
}
