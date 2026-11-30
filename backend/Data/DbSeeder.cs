using AtourNajd.API.Data;
using AtourNajd.API.Models;
using Microsoft.EntityFrameworkCore;

namespace AtourNajd.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // 1. إنشاء مدير المتجر الافتراضي
        if (!await db.Users.AnyAsync(u => u.Role == "Admin"))
        {
            var admin = new User
            {
                Name = "مدير المتجر",
                Email = "admin@atournajd.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "Admin",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            db.Users.Add(admin);
            await db.SaveChangesAsync();
        }

        // 2. إنشاء الأقسام الرئيسية
        if (!await db.Categories.AnyAsync())
        {
            var categories = new List<Category>
            {
                new Category { Name = "عطور نجد الفاخرة", Slug = "najd-perfumes", Description = "أفخم العطور الشرقية المبتكرة من روائع التراث النجدي الأصيل", SortOrder = 1, IsActive = true },
                new Category { Name = "أدهان العود المعتقة", Slug = "oud-oils", Description = "أدهان عود بيور معتقة لسنوات بنكهات بخورية وسويتية نادرة", SortOrder = 2, IsActive = true },
                new Category { Name = "المسك والعنبر", Slug = "musk-amber", Description = "أنقى أنواع المسك الملكي الأبيض ونفحات العنبر الجذابة", SortOrder = 3, IsActive = true },
                new Category { Name = "بخور ومبثوث نجد", Slug = "incense-bakhoor", Description = "أجود رقائق العود المروكي والمبثوث المعطر للمناسبات", SortOrder = 4, IsActive = true },
            };
            db.Categories.AddRange(categories);
            await db.SaveChangesAsync();
        }

        // 3. إنشاء المنتجات والمخزون
        if (!await db.Products.AnyAsync())
        {
            var catPerfumes = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "najd-perfumes");
            var catOud = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "oud-oils");
            var catMusk = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "musk-amber");
            var catIncense = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "incense-bakhoor");

            var productsToSeed = new[]
            {
                new
                {
                    Name = "عطر طويق الملكي",
                    Description = "عطر فاخر مستوحى من شموخ جبال طويق، مزيج ساحر من دهن العود الكمبودي والزعفران والعنبر الأصيل.",
                    Price = 380m,
                    CategoryId = catPerfumes?.Id ?? 1,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 1,
                    Stock = 35,
                    Image = "/logo-gold.png"
                },
                new
                {
                    Name = "عطر ليل نجد",
                    Description = "نفحات دافئة من خشب الصندل والباتشولي مع لمسات الهيل واللبان الظفاري، لإطلالة مسائية ساحرة.",
                    Price = 290m,
                    CategoryId = catPerfumes?.Id ?? 1,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 2,
                    Stock = 22,
                    Image = "/logo-white.png"
                },
                new
                {
                    Name = "دهن عود كمبودي معتق سوبر",
                    Description = "دهن عود كمبودي صافي، معتق لأكثر من 15 عاماً، فوحان وثبات يدوم لأيام بنكهة بخورية سويتية.",
                    Price = 450m,
                    CategoryId = catOud?.Id ?? 2,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 3,
                    Stock = 15,
                    Image = "/logo-gold.png"
                },
                new
                {
                    Name = "مسك نجد الأبيض",
                    Description = "نظافة وانتعاش لا يُقاوم، مسك أبيض نقي ممزوج بزهور الوادي والورد الطائفي الفواح.",
                    Price = 180m,
                    CategoryId = catMusk?.Id ?? 3,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 4,
                    Stock = 40,
                    Image = "/logo.png"
                },
                new
                {
                    Name = "مخلط العاذرية الخاص",
                    Description = "توليفة نجدية تراثية خاصة تجمع بين الورد الجوري، دهن العود، والمسك الملكي لإحساس من الفخامة المتفردة.",
                    Price = 320m,
                    CategoryId = catPerfumes?.Id ?? 1,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 5,
                    Stock = 18,
                    Image = "/logo-gold.png"
                },
                new
                {
                    Name = "بخور رقائق العود المروكي",
                    Description = "رقائق مروكي فاخرة منتقاة بعناية للمناسبات والمجالس النجدية العامرة برائحة زكية هادئة وباردة.",
                    Price = 260m,
                    CategoryId = catIncense?.Id ?? 4,
                    IsActive = true,
                    IsFeatured = true,
                    SortOrder = 6,
                    Stock = 25,
                    Image = "/logo.png"
                }
            };

            foreach (var p in productsToSeed)
            {
                var product = new Product
                {
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    CategoryId = p.CategoryId,
                    IsActive = p.IsActive,
                    IsFeatured = p.IsFeatured,
                    SortOrder = p.SortOrder,
                    CreatedAt = DateTime.UtcNow
                };
                db.Products.Add(product);
                await db.SaveChangesAsync();

                // المخزون
                db.Inventories.Add(new Inventory
                {
                    ProductId = product.Id,
                    CurrentQty = p.Stock,
                    LowStockThreshold = 5
                });

                // صورة المنتج
                db.ProductImages.Add(new ProductImage
                {
                    ProductId = product.Id,
                    ImageUrl = p.Image,
                    IsMain = true
                });

                await db.SaveChangesAsync();
            }
        }

        // 4. إعدادات المتجر العامة وحسابات التحويل (بن دول، العمقي، الكريمي)
        var defaultSettings = new Dictionary<string, string>
        {
            ["StoreName"] = "عطور نجد",
            ["StoreDescription"] = "أرقى العطور العربية وأدهان العود المعتقة من قلب نجد الأصالة",
            ["ContactPhone"] = "737776994",
            ["ContactEmail"] = "sales@atournajd.com",
            ["BankAccountName"] = "عمار بايزيد",
            ["BinDowalExchangeNumber"] = "23198859",
            ["BinDowalExchangeName"] = "عمار بايزيد",
            ["BinDowalBankNumber"] = "275410",
            ["BinDowalBankName"] = "عمار بايزيد",
            ["BinDowalPayNumber"] = "779455834",
            ["BinDowalPayName"] = "عمار بايزيد",
            ["AlOmqiAccountName"] = "عمار بايزيد",
            ["AlOmqiAccountNumber"] = "254286366",
            ["AlKuraimiSaudiName"] = "عمار بايزيد",
            ["AlKuraimiSaudiNumber"] = "3067939448",
            ["AlKuraimiYemeniName"] = "عمار بايزيد",
            ["AlKuraimiYemeniNumber"] = "3068008866",
            ["LowStockThreshold"] = "5"
        };

        foreach (var (key, value) in defaultSettings)
        {
            var existing = await db.Settings.FirstOrDefaultAsync(s => s.Key == key);
            if (existing == null)
            {
                db.Settings.Add(new Setting { Key = key, Value = value });
            }
            else if (key.Contains("Number") || key.Contains("Name"))
            {
                existing.Value = value;
            }
        }
        await db.SaveChangesAsync();

        // 5. مندوب تسويقي افتراضي
        if (!await db.Agents.AnyAsync())
        {
            var agent = new Agent
            {
                Name = "فهد الدوسري",
                Code = "NAJD10",
                Phone = "0555123456",
                Email = "fahad@atournajd.com",
                IsActive = true,
                Notes = "المندوب المعتمد لمنطقة الرياض"
            };
            db.Agents.Add(agent);
            await db.SaveChangesAsync();
        }

        // 6. طلب تجريبي أولي لعرضه في لوحة الإدارة
        if (!await db.Orders.AnyAsync())
        {
            var firstProduct = await db.Products.FirstOrDefaultAsync();
            if (firstProduct != null)
            {
                var customer = new Customer
                {
                    Name = "سلطان العتيبي",
                    Phone = "0509876543",
                    Email = "sultan@example.com",
                    City = "الرياض",
                    Address = "حي النرجس، شارع أنس بن مالك"
                };
                db.Customers.Add(customer);
                await db.SaveChangesAsync();

                var order = new Order
                {
                    OrderNumber = "ORD-2026-1001",
                    CustomerId = customer.Id,
                    GuestName = customer.Name,
                    GuestPhone = customer.Phone,
                    GuestEmail = customer.Email,
                    City = customer.City,
                    Address = customer.Address,
                    SubTotal = firstProduct.Price,
                    Total = firstProduct.Price + 25m, // شامل الشحن
                    Status = "New",
                    PaymentMethod = "BankTransfer",
                    PaymentStatus = "UnderReview",
                    AgentCode = "NAJD10",
                    CreatedAt = DateTime.UtcNow.AddHours(-2)
                };
                db.Orders.Add(order);
                await db.SaveChangesAsync();

                db.OrderItems.Add(new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = firstProduct.Id,
                    ProductName = firstProduct.Name,
                    Quantity = 1,
                    UnitPrice = firstProduct.Price,
                    Total = firstProduct.Price
                });
                await db.SaveChangesAsync();
            }
        }
    }
}
