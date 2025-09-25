using JobManagementByUyenHan.Server.DTOs;
using JobManagementByUyenHan.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace JobManagementByUyenHan.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly DBContext _context;
        private readonly IConfiguration _config;

        public AuthController(DBContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var user = await _context.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.Email == request.Email);

                if (user == null || user.IsDeleted == true)
                {
                    // Email không tồn tại
                    return Unauthorized("Đăng nhập thất bại! Vui lòng kiểm tra email hoặc mật khẩu.");
                }

                if (user.IsActive == false)
                {
                    // Tài khoản bị khóa
                    return Unauthorized("Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.");
                }

                if (user.PasswordHash != request.Password)
                {
                    // Mật khẩu sai
                    return Unauthorized("Đăng nhập thất bại! Vui lòng kiểm tra email hoặc mật khẩu.");
                }

                // Tạo token
                var token = GenerateJwtToken(user);

                return Ok(new
                {
                    token,
                    userId = user.UserId,
                    email = user.Email,
                    fullName = user.FullName,
                    role = user.Role?.RoleName
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Lỗi máy chủ: " + ex.Message);
            }
        }



        private string GenerateJwtToken(User user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                    new Claim("userId", user.UserId.ToString()), // 👈 thêm dòng này

                new Claim(ClaimTypes.Name, user.FullName ?? ""),
                new Claim(ClaimTypes.Email, user.Email ?? ""),
                new Claim(ClaimTypes.Role, user.Role?.RoleName ?? "")
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(Convert.ToDouble(_config["Jwt:ExpiresInMinutes"])),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
