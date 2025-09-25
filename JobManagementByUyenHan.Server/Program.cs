using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 🔌 Kết nối SQL Server
var connection = "Data Source=.;Initial Catalog=CompanyManagement;TrustServerCertificate=True;Persist Security Info=True;User ID=sa;Password=123456";
builder.Services.AddDbContext<DBContext>(options =>
    options.UseSqlServer(connection));

// 🔁 Bỏ vòng lặp JSON
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// 🌐 Cho phép frontend React truy cập
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy => policy
            .WithOrigins("https://localhost:52808") // ✅ Địa chỉ frontend React
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

// 🔒 Cấu hình xác thực bằng JWT
var jwtKey = builder.Configuration["Jwt:Key"] ?? "your_super_secret_key_here";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "yourIssuer";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "yourAudience";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = true;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// 🧪 Swagger + token config
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "JobManagementByUyenHan API", Version = "v1" });

    // 🔐 Cho phép Swagger truyền JWT Token
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Description = "Nhập JWT Token vào đây",
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement {
    {
        new OpenApiSecurityScheme
        {
            Reference = new OpenApiReference
            {
                Type=ReferenceType.SecurityScheme,
                Id="Bearer"
            }
        },
        new string[]{}
    }});
});

var app = builder.Build();

// 🌐 Dev: Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "JobManagementByUyenHan API V1");
        c.RoutePrefix = "swagger";
    });
}

// Dùng static files từ wwwroot (mặc định)
app.UseStaticFiles();


// 🔐 Middleware
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseDefaultFiles();

app.UseCors("AllowFrontend");
app.UseAuthentication();

var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "Uploads");
if (!Directory.Exists(uploadPath))
{
    Directory.CreateDirectory(uploadPath);
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadPath),
    RequestPath = "/Uploads"
});



// ✅ Bắt buộc phải đặt trước Authorization
app.UseAuthorization();

app.MapControllers();
app.MapFallbackToFile("/index.html");

app.Run();
