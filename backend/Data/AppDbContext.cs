using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Models;

namespace AtourNajd.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();
    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<Setting> Settings => Set<Setting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email).IsUnique();

        // Customer
        modelBuilder.Entity<Customer>()
            .HasOne(c => c.User)
            .WithOne(u => u.Customer)
            .HasForeignKey<Customer>(c => c.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        // Category
        modelBuilder.Entity<Category>()
            .HasIndex(c => c.Slug).IsUnique();

        // Product
        modelBuilder.Entity<Product>()
            .HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // ProductImage
        modelBuilder.Entity<ProductImage>()
            .HasOne(pi => pi.Product)
            .WithMany(p => p.Images)
            .HasForeignKey(pi => pi.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        // Inventory
        modelBuilder.Entity<Inventory>()
            .HasOne(i => i.Product)
            .WithOne(p => p.Inventory)
            .HasForeignKey<Inventory>(i => i.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        // Order
        modelBuilder.Entity<Order>()
            .HasIndex(o => o.OrderNumber).IsUnique();

        modelBuilder.Entity<Order>()
            .HasOne(o => o.Customer)
            .WithMany(c => c.Orders)
            .HasForeignKey(o => o.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Order>()
            .HasOne(o => o.Agent)
            .WithMany(a => a.Orders)
            .HasForeignKey(o => o.AgentId)
            .OnDelete(DeleteBehavior.SetNull);

        // OrderItem
        modelBuilder.Entity<OrderItem>()
            .HasOne(oi => oi.Order)
            .WithMany(o => o.Items)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderItem>()
            .HasOne(oi => oi.Product)
            .WithMany(p => p.OrderItems)
            .HasForeignKey(oi => oi.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        // InventoryTransaction
        modelBuilder.Entity<InventoryTransaction>()
            .HasOne(it => it.Product)
            .WithMany(p => p.InventoryTransactions)
            .HasForeignKey(it => it.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        // Agent
        modelBuilder.Entity<Agent>()
            .HasIndex(a => a.Code).IsUnique();

        // Setting
        modelBuilder.Entity<Setting>()
            .HasIndex(s => s.Key).IsUnique();

        // Seed Data - إعدادات افتراضية
        modelBuilder.Entity<Setting>().HasData(
            new Setting { Id = 1, Key = "StoreName", Value = "عطور نجد", Description = "اسم المتجر", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 2, Key = "StorePhone", Value = "", Description = "رقم هاتف التواصل", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 3, Key = "StoreEmail", Value = "", Description = "البريد الإلكتروني", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 4, Key = "BankAccountName", Value = "", Description = "اسم صاحب الحساب البنكي", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 5, Key = "BankAccountNumber", Value = "", Description = "رقم الحساب البنكي / الآيبان", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 6, Key = "BankName", Value = "", Description = "اسم البنك", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Setting { Id = 7, Key = "LowStockThreshold", Value = "5", Description = "حد تنبيه المخزون المنخفض", UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
