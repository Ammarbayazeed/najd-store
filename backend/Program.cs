using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using System.Text;
using AtourNajd.API.Data;
using AtourNajd.API.Middleware;
using AtourNajd.API.Services;

var builder = WebApplication.CreateBuilder(args);

// ===== Serilog Logging =====
try
{
    Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, "logs"));
}
catch { }

try
{
    Log.Logger = new LoggerConfiguration()
        .MinimumLevel.Information()
        .WriteTo.Console()
        .WriteTo.File(Path.Combine(AppContext.BaseDirectory, "logs", "log-.txt"), rollingInterval: RollingInterval.Day)
        .CreateLogger();
    builder.Host.UseSerilog();
}
catch (Exception ex)
{
    Console.WriteLine($"Serilog init warning: {ex.Message}");
}

// ===== قاعدة البيانات =====
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ===== JWT Authentication =====
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? throw new Exception("JWT SecretKey is required");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
            ValidateIssuer = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidateAudience = true,
            ValidAudience = jwtSettings["Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ===== CORS =====
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.SetIsOriginAllowed(_ => true)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ===== Services =====
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProductService>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<OrderService>();
builder.Services.AddScoped<CustomerService>();
builder.Services.AddScoped<InventoryService>();
builder.Services.AddScoped<AgentService>();
builder.Services.AddScoped<FileService>();
builder.Services.AddScoped<ExcelService>();
builder.Services.AddScoped<SettingService>();

// ===== Controllers =====
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// ===== Swagger =====
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "عطور نجد API",
        Version = "v1",
        Description = "واجهة برمجية لمتجر عطور نجد الإلكتروني"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header. أدخل: Bearer {token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ===== Middleware Pipeline =====
app.UseMiddleware<ErrorHandlingMiddleware>();

// Swagger متاح دائماً لتسهيل فحص الـ API عند النشر
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "عطور نجد API v1");
    c.RoutePrefix = "swagger";
});

app.UseCors("AllowFrontend");
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

// نقطة فحص سريعة للحالة (Health Check)
app.MapGet("/api/health", () => Results.Ok(new 
{ 
    status = "healthy", 
    store = "عطور نجد", 
    time = DateTime.UtcNow 
}));

// نقطة تهيئة قاعدة البيانات عند الحاجة للفحص
app.MapGet("/api/setup-database", async (AppDbContext db) =>
{
    try
    {
        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(db);
        return Results.Ok(new { success = true, message = "تم ترحيل وتهيئة قاعدة البيانات بنجاح!" });
    }
    catch (Exception ex)
    {
        return Results.Problem(detail: ex.Message, title: "خطأ في الاتصال بقاعدة البيانات");
    }
});

app.MapGet("/", () => Results.Redirect("/swagger"));
app.MapControllers();
app.MapFallbackToFile("index.html");

// ===== تشغيل تهيئة قاعدة البيانات في الخلفية بدون حظر بدء تشغيل السيرفر =====
_ = Task.Run(async () =>
{
    try
    {
        await Task.Delay(2000);
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        Log.Information("Applying migrations to database...");
        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(db);
        Log.Information("Database migrated and seeded successfully.");
    }
    catch (Exception ex)
    {
        Log.Error(ex, "An error occurred during database migration/seeding.");
    }
});

app.Run();
