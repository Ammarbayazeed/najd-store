using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AtourNajd.API.Models;

public class Order
{
    public int Id { get; set; }

    [MaxLength(20)]
    public string OrderNumber { get; set; } = string.Empty;

    public int? CustomerId { get; set; }

    // بيانات الضيف
    [MaxLength(100)]
    public string? GuestName { get; set; }

    [MaxLength(20)]
    public string? GuestPhone { get; set; }

    [MaxLength(100)]
    public string? GuestEmail { get; set; }

    // بيانات التوصيل
    [MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? DeliveryNotes { get; set; }

    // المبالغ
    [Column(TypeName = "decimal(18,2)")]
    public decimal SubTotal { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal Total { get; set; }

    // الحالة
    [MaxLength(50)]
    public string Status { get; set; } = "New";
    // New, Confirming, Preparing, OutForDelivery, Completed, Cancelled

    // الدفع
    [MaxLength(50)]
    public string PaymentMethod { get; set; } = "BankTransfer";

    [MaxLength(50)]
    public string PaymentStatus { get; set; } = "Pending";
    // Pending, UnderReview, Confirmed, Rejected

    [MaxLength(500)]
    public string? PaymentProofUrl { get; set; }

    // المندوب
    [MaxLength(20)]
    public string? AgentCode { get; set; }

    public int? AgentId { get; set; }

    // ملاحظات الإدارة
    [MaxLength(1000)]
    public string? AdminNotes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    // Navigation
    public Customer? Customer { get; set; }
    public Agent? Agent { get; set; }
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
