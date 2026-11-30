export type NotificationType =
  | 'TICKET_CREATED'
  | 'TICKET_ASSIGNED'
  | 'TICKET_COMMENTED'
  | 'TICKET_STATUS_CHANGED'
  | 'TICKET_RESOLVED'
  | 'SLA_AT_RISK'
  | 'SLA_BREACHED';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  ticketId: string | null;
  ticketNumber: string | null;
  read: boolean;
  createdAt: string;
}