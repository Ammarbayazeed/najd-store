using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using AtourNajd.API.Data;

namespace AtourNajd.API.Services;

public class ExcelService
{
    private readonly AppDbContext _db;

    public ExcelService(AppDbContext db) => _db = db;

    public async Task<byte[]> ExportOrdersAsync(string? status = null, DateTime? from = null, DateTime? to = null, string? agentCode = null)
    {
        var query = _db.Orders.Include(o => o.Customer).Include(o => o.Agent).AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(o => o.Status == status);
        if (from.HasValue) query = query.Where(o => o.CreatedAt >= from.Value);
        if (to.HasValue) query = query.Where(o => o.CreatedAt <= to.Value.AddDays(1));
        if (!string.IsNullOrWhiteSpace(agentCode)) query = query.Where(o => o.AgentCode == agentCode);

        var orders = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("الطلبات");

        // ترويسة
        var headers = new[] { "رقم الطلب", "اسم العميل", "الهاتف", "المدينة", "الإجمالي", "حالة الطلب", "حالة الدفع", "المندوب", "تاريخ الطلب" };
        for (int i = 0; i < headers.Length; i++)
        {
            ws.Cell(1, i + 1).Value = headers[i];
            ws.Cell(1, i + 1).Style.Font.Bold = true;
            ws.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.FromHtml("#8A5D3C");
            ws.Cell(1, i + 1).Style.Font.FontColor = XLColor.White;
        }

        // البيانات
        for (int i = 0; i < orders.Count; i++)
        {
            var o = orders[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = o.OrderNumber;
            ws.Cell(row, 2).Value = o.GuestName ?? o.Customer?.Name ?? "";
            ws.Cell(row, 3).Value = o.GuestPhone ?? o.Customer?.Phone ?? "";
            ws.Cell(row, 4).Value = o.City;
            ws.Cell(row, 5).Value = (double)o.Total;
            ws.Cell(row, 5).Style.NumberFormat.Format = "#,##0.00";
            ws.Cell(row, 6).Value = TranslateStatus(o.Status);
            ws.Cell(row, 7).Value = TranslatePaymentStatus(o.PaymentStatus);
            ws.Cell(row, 8).Value = o.Agent?.Name ?? "";
            ws.Cell(row, 9).Value = o.CreatedAt.ToLocalTime().ToString("yyyy-MM-dd HH:mm");
        }

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    public async Task<byte[]> ExportProductsAsync(int? categoryId = null)
    {
        var query = _db.Products.Include(p => p.Category).Include(p => p.Inventory).AsQueryable();
        if (categoryId.HasValue) query = query.Where(p => p.CategoryId == categoryId.Value);
        var products = await query.OrderBy(p => p.Category!.Name).ThenBy(p => p.Name).ToListAsync();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("المنتجات");
        var headers = new[] { "الكود", "اسم المنتج", "القسم", "السعر", "الكمية المتوفرة", "الحالة", "مميز", "تاريخ الإضافة" };
        for (int i = 0; i < headers.Length; i++)
        {
            ws.Cell(1, i + 1).Value = headers[i];
            ws.Cell(1, i + 1).Style.Font.Bold = true;
            ws.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.FromHtml("#8A5D3C");
            ws.Cell(1, i + 1).Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < products.Count; i++)
        {
            var p = products[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = p.Id;
            ws.Cell(row, 2).Value = p.Name;
            ws.Cell(row, 3).Value = p.Category?.Name ?? "";
            ws.Cell(row, 4).Value = (double)p.Price;
            ws.Cell(row, 4).Style.NumberFormat.Format = "#,##0.00";
            ws.Cell(row, 5).Value = p.Inventory?.CurrentQty ?? 0;
            ws.Cell(row, 6).Value = p.IsActive ? "نشط" : "مخفي";
            ws.Cell(row, 7).Value = p.IsFeatured ? "نعم" : "لا";
            ws.Cell(row, 8).Value = p.CreatedAt.ToLocalTime().ToString("yyyy-MM-dd");
        }

        ws.Columns().AdjustToContents();
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    public async Task<byte[]> ExportCustomersAsync()
    {
        var customers = await _db.Customers
            .Select(c => new
            {
                c.Id, c.Name, c.Phone, c.Email, c.City,
                OrderCount = c.Orders.Count,
                TotalSpent = c.Orders.Where(o => o.Status == "Completed").Sum(o => o.Total),
                c.CreatedAt
            })
            .OrderByDescending(c => c.TotalSpent)
            .ToListAsync();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("العملاء");
        var headers = new[] { "الكود", "الاسم", "الهاتف", "البريد الإلكتروني", "المدينة", "عدد الطلبات", "إجمالي المشتريات", "تاريخ التسجيل" };
        for (int i = 0; i < headers.Length; i++)
        {
            ws.Cell(1, i + 1).Value = headers[i];
            ws.Cell(1, i + 1).Style.Font.Bold = true;
            ws.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.FromHtml("#8A5D3C");
            ws.Cell(1, i + 1).Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < customers.Count; i++)
        {
            var c = customers[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = c.Id;
            ws.Cell(row, 2).Value = c.Name;
            ws.Cell(row, 3).Value = c.Phone;
            ws.Cell(row, 4).Value = c.Email ?? "";
            ws.Cell(row, 5).Value = c.City ?? "";
            ws.Cell(row, 6).Value = c.OrderCount;
            ws.Cell(row, 7).Value = (double)c.TotalSpent;
            ws.Cell(row, 7).Style.NumberFormat.Format = "#,##0.00";
            ws.Cell(row, 8).Value = c.CreatedAt.ToLocalTime().ToString("yyyy-MM-dd");
        }

        ws.Columns().AdjustToContents();
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    public async Task<byte[]> ExportAgentsAsync()
    {
        var agents = await _db.Agents
            .Select(a => new
            {
                a.Id, a.Name, a.Code, a.Phone, a.Email,
                TotalOrders = a.Orders.Count,
                CompletedOrders = a.Orders.Count(o => o.Status == "Completed"),
                TotalSales = a.Orders.Where(o => o.Status == "Completed").Sum(o => o.Total),
                a.IsActive, a.CreatedAt
            })
            .ToListAsync();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("المندوبون");
        var headers = new[] { "الكود", "الاسم", "رمز الإحالة", "الهاتف", "البريد", "إجمالي الطلبات", "الطلبات المكتملة", "إجمالي المبيعات", "الحالة" };
        for (int i = 0; i < headers.Length; i++)
        {
            ws.Cell(1, i + 1).Value = headers[i];
            ws.Cell(1, i + 1).Style.Font.Bold = true;
            ws.Cell(1, i + 1).Style.Fill.BackgroundColor = XLColor.FromHtml("#8A5D3C");
            ws.Cell(1, i + 1).Style.Font.FontColor = XLColor.White;
        }

        for (int i = 0; i < agents.Count; i++)
        {
            var a = agents[i];
            var row = i + 2;
            ws.Cell(row, 1).Value = a.Id;
            ws.Cell(row, 2).Value = a.Name;
            ws.Cell(row, 3).Value = a.Code;
            ws.Cell(row, 4).Value = a.Phone ?? "";
            ws.Cell(row, 5).Value = a.Email ?? "";
            ws.Cell(row, 6).Value = a.TotalOrders;
            ws.Cell(row, 7).Value = a.CompletedOrders;
            ws.Cell(row, 8).Value = (double)a.TotalSales;
            ws.Cell(row, 8).Style.NumberFormat.Format = "#,##0.00";
            ws.Cell(row, 9).Value = a.IsActive ? "نشط" : "معطل";
        }

        ws.Columns().AdjustToContents();
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    private static string TranslateStatus(string status) => status switch
    {
        "New" => "جديد",
        "Confirming" => "قيد التأكيد",
        "Preparing" => "قيد التجهيز",
        "OutForDelivery" => "خرج للتوصيل",
        "Completed" => "مكتمل",
        "Cancelled" => "ملغي",
        _ => status
    };

    private static string TranslatePaymentStatus(string status) => status switch
    {
        "Pending" => "بانتظار الدفع",
        "UnderReview" => "قيد المراجعة",
        "Confirmed" => "مؤكد",
        "Rejected" => "مرفوض",
        _ => status
    };
}
