namespace Helpdesk.Api.Dtos;

public record StatsDto(
    int Total,
    int Open,
    int ClosedLast7Days,
    double? AverageHoursToClose,
    Dictionary<string, int> ByStatus,
    Dictionary<string, int> ByCategory
);