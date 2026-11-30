using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using EmployeeTaskPortal.Api.Models;

namespace EmployeeTaskPortal.Api.Services;

public class AuthService
{
    private readonly byte[] _signingKey;

    private readonly Dictionary<string, (string Password, UserInfo User)> _demoUsers =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["admin@company.com"] = ("Admin@123", new UserInfo("Priya Sharma", "admin@company.com", "Engineering Manager")),
            ["manager@company.com"] = ("Manager@123", new UserInfo("Rahul Verma", "manager@company.com", "Project Lead"))
        };

    public AuthService(IConfiguration configuration)
    {
        var configuredKey = configuration["Auth:SigningKey"];
        var secret = string.IsNullOrWhiteSpace(configuredKey)
            ? "EmployeeTaskPortal_Demo_Secret_Key_2026!"
            : configuredKey;
        _signingKey = Encoding.UTF8.GetBytes(secret);
    }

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

        if (!CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(parts[2]),
                Encoding.UTF8.GetBytes(expectedSignature)))
        {
            return false;
        }

        try
        {
            var payloadBytes = Base64UrlDecode(parts[1]);
            using var doc = JsonDocument.Parse(payloadBytes);
            if (!doc.RootElement.TryGetProperty("exp", out var expEl) || !expEl.TryGetInt64(out var expUnix))
            {
                return false;
            }

            return expUnix > DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        }
        catch
        {
            return false;
        }
    }

    private string GenerateToken(UserInfo user)
    {
        var header = Base64UrlEncode("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        var expiresAt = DateTimeOffset.UtcNow.AddHours(8).ToUnixTimeSeconds();
        var payloadJson = JsonSerializer.Serialize(new
        {
            email = user.Email,
            name = user.Name,
            role = user.Role,
            exp = expiresAt
        });
        var payload = Base64UrlEncode(payloadJson);
        var signature = ComputeSignature($"{header}.{payload}");
        return $"{header}.{payload}.{signature}";
    }

    private string ComputeSignature(string data)
    {
        using var hmac = new HMACSHA256(_signingKey);
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
        return Base64UrlEncode(hash);
    }

    private static string Base64UrlEncode(string input) =>
        Base64UrlEncode(Encoding.UTF8.GetBytes(input));

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] Base64UrlDecode(string input)
    {
        var padded = input.Replace('-', '+').Replace('_', '/');
        switch (padded.Length % 4)
        {
            case 2: padded += "=="; break;
            case 3: padded += "="; break;
        }
        return Convert.FromBase64String(padded);
    }
}
