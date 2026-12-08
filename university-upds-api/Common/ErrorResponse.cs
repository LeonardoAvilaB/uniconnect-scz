namespace UniversityUpds.Api.Common;

public record ErrorResponse(string Message, string Error, int StatusCode);

public record ValidationErrorResponse(List<string> Message, string Error, int StatusCode);
