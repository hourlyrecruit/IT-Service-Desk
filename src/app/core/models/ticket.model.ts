export type TicketPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type TicketCategory =
  | 'Hardware'
  | 'Software'
  | 'Network'
  | 'Email'
  | 'Account Access'
  | 'Security'
  | 'Other';
export type SlaState = 'On Track' | 'At Risk' | 'Breached' | 'Resolved';

export interface TicketComment {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface TicketHistoryEntry {
  id: string;
  ticketId: string;
  action: string;
  description: string;
  performedBy: string;
  performedByName: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  requesterId: string;
  requesterName: string;
  assignedTo: string | null;
  assignedToName: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  slaResponseDeadline: string;
  slaResolutionDeadline: string;
  comments: TicketComment[];
  history: TicketHistoryEntry[];
}