using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AtourNajd.API.Models;

public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    [MaxLength(200)]
    public string ProductName { get; set; } = string.Empty; // نحفظ الاسم وقت الطلب

    public int Quantity { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal UnitPrice { get; set; } // السعر وقت الطلب

    [Column(TypeName = "decimal(18,2)")]
    public decimal Total { get; set; }

    // Navigation
    public Order? Order { get; set; }
    public Product? Product { get; set; }
}
