namespace Helpdesk.Api.Models;

    public class Comment
    {
        public int Id {get; set;}
        public int RequestId {get; set;}
        public Request Request {get; set;} = null!;
        public string Author {get; set;} = "";
        public string Body {get; set;} ="";
        public DateTime CreatedAt {get; set;} = DateTime.UtcNow;
    }
