using System.Security.Cryptography;
using System.Text;

namespace UniversityUpds.Api.Common;

public class ApiKeyMiddleware(RequestDelegate next, IConfiguration configuration)
{
    private const string HeaderName = "x-api-key";

    private readonly byte[] apiKey = Encoding.UTF8.GetBytes(
        configuration["Security:ApiKey"] is { Length: > 0 } valor
            ? valor
            : throw new InvalidOperationException("Falta configurar Security:ApiKey"));

    public async Task InvokeAsync(HttpContext context)
    {
        if (!context.Request.Path.StartsWithSegments("/api"))
        {
            await next(context);
            return;
        }

        var recibida = context.Request.Headers[HeaderName].ToString();
        if (string.IsNullOrEmpty(recibida)
            || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(recibida), apiKey))
        {
            throw new UnauthorizedException("API Key inválida o ausente");
        }

        await next(context);
    }
}
