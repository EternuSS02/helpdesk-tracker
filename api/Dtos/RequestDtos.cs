using System.ComponentModel.DataAnnotations;
using Helpdesk.Api.Models;

namespace Helpdesk.Api.Dtos;

public record CreateRequestDto(
    [Required, MaxLength(200)] string Title,
    string Description,
    RequestCategory Category,
    RequestPriority Priority,
    [Required] string RequestedBy);

public record ChangeStatusDto(RequestStatus Status, [Required] string ChangedBy);

public record AddCommentDto([Required] string Author, [Required] string Body);

public record RequestSummaryDto(
    int Id, string Title, RequestCategory Category, RequestPriority Priority, RequestStatus Status, string RequestedBy, DateTime CreatedAt, DateTime? ClosedAt
);

public record CommentDto(int Id, string Author, string Body, DateTime CreatedAt);

public record StatusChangeDto(RequestStatus From, RequestStatus To, string ChangedBy, DateTime ChangedAt);

public record RequestDetailDto(
    int Id, string Title, string Description, RequestCategory Category, RequestPriority Priority, RequestStatus Status, string RequestedBy, DateTime CreatedAt, DateTime? ClosedAt, List<CommentDto> Comments, List<StatusChangeDto> History);
