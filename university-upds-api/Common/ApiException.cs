namespace UniversityUpds.Api.Common;

public abstract class ApiException(string message, string error, int statusCode) : Exception(message)
{
    public string Error { get; } = error;
    public int StatusCode { get; } = statusCode;
}

public class BadRequestException(string message)
    : ApiException(message, "Bad Request", StatusCodes.Status400BadRequest);

public class UnauthorizedException(string message)
    : ApiException(message, "Unauthorized", StatusCodes.Status401Unauthorized);

public class NotFoundException(string message)
    : ApiException(message, "Not Found", StatusCodes.Status404NotFound);

public class ConflictException(string message)
    : ApiException(message, "Conflict", StatusCodes.Status409Conflict);
