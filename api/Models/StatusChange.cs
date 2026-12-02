namespace Helpdesk.Api.Models;

    public class StatusChange
    {
        public int Id { get; set; }
        public int RequestId { get; set; }
        public Request Request { get; set; } = null!;
        public RequestStatus From { get; set; }
        public RequestStatus To { get; set; }
        public string ChangedBy { get; set; } = "";
        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    }
