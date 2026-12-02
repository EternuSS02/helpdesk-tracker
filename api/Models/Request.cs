namespace Helpdesk.Api.Models;

    public class Request
    {
        public int Id { get; set; }
        public string Title { get; set; } = "";
        public string Description { get; set; } = "";
        public RequestCategory Category {get; set;}
        public RequestPriority Priority {get; set;} = RequestPriority.Normal;
        public RequestStatus Status {get; set;} = RequestStatus.New;
        public string RequestedBy {get; set;} = "";
        public DateTime CreatedAt {get; set;} = DateTime.UtcNow;
        public DateTime? ClosedAt {get; set;}

        public List<Comment> Comments {get; set;} = new();
        public List<StatusChange> History {get; set;} = new();
    }
