using System.Security.Cryptography;
using System.Text;
using EmployeeTaskPortal.Api.Models;

namespace EmployeeTaskPortal.Api.Services;

public class AuthService
{
    // Demo secret key for signing tokens (for production, store in secure config/env vars).
    private static readonly byte[] SigningKey = Encoding.UTF8.GetBytes("EmployeeTaskPortal_Demo_Secret_Key_2026!");

    private readonly Dictionary<string, (string Password, UserInfo User)> _demoUsers =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["admin@company.com"] = ("Admin@123", new UserInfo("Priya Sharma", "admin@company.com", "Engineering Manager")),
            ["manager@company.com"] = ("Manager@123", new UserInfo("Rahul Verma", "manager@company.com", "Project Lead"))
        };

    public LoginResponse? Authenticate(LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return null;
        }

        if (!_demoUsers.TryGetValue(request.Email.Trim(), out var account))
        {
            return null;
        }

        if (account.Password != request.Password)
        {
            return null;
        }

        var token = GenerateToken(account.User);
        return new LoginResponse(token, account.User);
    }

    public bool ValidateToken(string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return false;
        }

        var parts = token.Split('.');
        if (parts.Length != 3)
        {
            return false;
        }

        var unsignedData = $"{parts[0]}.{parts[1]}";
        var expectedSignature = ComputeSignature(unsignedData);

        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(parts[2]),
            Encoding.UTF8.GetBytes(expectedSignature)
        );
    }

    private static string GenerateToken(UserInfo user)
    {
        var header = Base64UrlEncode("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        var expiresAt = DateTimeOffset.UtcNow.AddHours(8).ToUnixTimeSeconds();
        var payloadJson = $"{{\"email\":\"{user.Email}\",\"name\":\"{user.Name}\",\"role\":\"{user.Role}\",\"exp\":{expiresAt}}}";
        var payload = Base64UrlEncode(payloadJson);
        var signature = ComputeSignature($"{header}.{payload}");
        return $"{header}.{payload}.{signature}";
    }

    private static string ComputeSignature(string data)
    {
        using var hmac = new HMACSHA256(SigningKey);
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
        return Base64UrlEncode(hash);
    }

    private static string Base64UrlEncode(string input) =>
        Base64UrlEncode(Encoding.UTF8.GetBytes(input));

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}
