using System.ComponentModel.DataAnnotations;

namespace AtourNajd.API.Models;

public class Customer
{
    public int Id { get; set; }

    public int? UserId { get; set; } // null = ضيف

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? Email { get; set; }

    [MaxLength(100)]
    public string? City { get; set; }

    [MaxLength(500)]
    public string? Address { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User? User { get; set; }
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
