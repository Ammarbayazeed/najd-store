namespace AtourNajd.API.Services;

public class FileService
{
    private readonly IWebHostEnvironment _env;
    private readonly IConfiguration _config;
    private readonly ILogger<FileService> _logger;

    public FileService(IWebHostEnvironment env, IConfiguration config, ILogger<FileService> logger)
    {
        _env = env;
        _config = config;
        _logger = logger;
    }

    public async Task<string> SaveProductImageAsync(IFormFile file)
    {
        ValidateImage(file);
        return await SaveFileAsync(file, "uploads/products");
    }

    public async Task<string> SavePaymentProofAsync(IFormFile file)
    {
        ValidatePaymentProof(file);
        return await SaveFileAsync(file, "uploads/payments");
    }

    public void DeleteFile(string? relativeUrl)
    {
        if (string.IsNullOrWhiteSpace(relativeUrl)) return;
        var fullPath = Path.Combine(_env.WebRootPath, relativeUrl.TrimStart('/'));
        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
            _logger.LogInformation("تم حذف الملف: {Path}", fullPath);
        }
    }

    private async Task<string> SaveFileAsync(IFormFile file, string folder)
    {
        var uploadsDir = Path.Combine(_env.WebRootPath, folder);
        Directory.CreateDirectory(uploadsDir);

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        var fileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsDir, fileName);

        await using var stream = new FileStream(filePath, FileMode.Create);
        await file.CopyToAsync(stream);

        return $"/{folder}/{fileName}";
    }

    private void ValidateImage(IFormFile file)
    {
        var allowed = _config.GetSection("FileStorage:AllowedImageExtensions").Get<string[]>()
            ?? new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var maxMB = _config.GetValue<int>("FileStorage:MaxFileSizeMB", 5);
        Validate(file, allowed, maxMB);
    }

    private void ValidatePaymentProof(IFormFile file)
    {
        var allowed = _config.GetSection("FileStorage:AllowedPaymentExtensions").Get<string[]>()
            ?? new[] { ".jpg", ".jpeg", ".png", ".webp", ".pdf" };
        var maxMB = _config.GetValue<int>("FileStorage:MaxFileSizeMB", 5);
        Validate(file, allowed, maxMB);
    }

    private static void Validate(IFormFile file, string[] allowedExtensions, int maxMB)
    {
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(ext))
            throw new ArgumentException($"نوع الملف غير مسموح به. الأنواع المسموحة: {string.Join(", ", allowedExtensions)}");

        if (file.Length > maxMB * 1024 * 1024)
            throw new ArgumentException($"حجم الملف يتجاوز الحد المسموح به ({maxMB} ميجابايت)");
    }
}
