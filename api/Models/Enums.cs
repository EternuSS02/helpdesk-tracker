namespace Helpdesk.Api.Models;

public enum RequestCategory { Hardware, Printer, Software, Website, Other }

public enum RequestPriority { Low, Normal, High, Urgent }

public enum RequestStatus { New, InProgress, WaitingForVendro, Resolved, Closed }
