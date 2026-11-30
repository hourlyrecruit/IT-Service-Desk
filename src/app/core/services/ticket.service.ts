import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { SlaService } from './sla.service';
import { NotificationService } from './notification.service';
import { Ticket, TicketComment, TicketHistoryEntry, TicketPriority, TicketStatus, TicketCategory } from '../models';
import { STORAGE_KEYS } from '../constants';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private ticketsSignal = signal<Ticket[]>([]);
  readonly tickets = this.ticketsSignal.asReadonly();

  constructor(
    private storage: StorageService,
    private auth: AuthService,
    private sla: SlaService,
    private notifications: NotificationService
  ) {
    this.load();
  }

  private load(): void {
    const stored = this.storage.get<Ticket[]>(STORAGE_KEYS.TICKETS);
    this.ticketsSignal.set(stored || []);
  }

  private persist(): void {
    this.storage.set(STORAGE_KEYS.TICKETS, this.ticketsSignal());
  }

  private nextTicketNumber(): string {
    const all = this.ticketsSignal();
    const year = new Date().getFullYear();
    const seq = all.length + 1;
    return `INC-${year}-${String(seq).padStart(5, '0')}`;
  }

  createTicket(data: { title: string; description: string; category: TicketCategory; priority: TicketPriority }): Ticket {
    const user = this.auth.currentUser();
    const now = new Date().toISOString();
    const deadlines = this.sla.computeDeadlines(data.priority, now);
    const ticket: Ticket = {
      id: 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      ticketNumber: this.nextTicketNumber(),
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: 'Open',
      requesterId: user?.id || '',
      requesterName: user?.name || 'Unknown',
      assignedTo: null,
      assignedToName: null,
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      slaResponseDeadline: deadlines.response,
      slaResolutionDeadline: deadlines.resolution,
      comments: [],
      history: [],
    };
    const historyEntry: TicketHistoryEntry = {
      id: 'h-' + Date.now(),
      ticketId: ticket.id,
      action: 'CREATED',
      description: `Ticket created by ${ticket.requesterName}.`,
      performedBy: ticket.requesterId,
      performedByName: ticket.requesterName,
      createdAt: now,
    };
    ticket.history.push(historyEntry);
    this.ticketsSignal.update((list) => [ticket, ...list]);
    this.persist();

    // Notify support agents (all active agents) and admins
    const users = this.auth.getUsers();
    const agents = users.filter((u) => u.role === 'SUPPORT_AGENT' || u.role === 'IT_ADMIN' || u.role === 'SUPER_ADMIN');
    agents.forEach((a) => {
      if (!this.notifications.exists(a.id, 'TICKET_CREATED', ticket.id)) {
        this.notifications.create(a.id, 'TICKET_CREATED', 'New Ticket Created', `${ticket.ticketNumber}: ${ticket.title}`, ticket.id, ticket.ticketNumber);
      }
    });
    // notify requester
    if (user && !this.notifications.exists(user.id, 'TICKET_CREATED', ticket.id)) {
      this.notifications.create(user.id, 'TICKET_CREATED', 'Ticket Submitted', `Your ticket ${ticket.ticketNumber} has been created.`, ticket.id, ticket.ticketNumber);
    }
    return ticket;
  }

  getTicket(id: string): Ticket | undefined {
    return this.ticketsSignal().find((t) => t.id === id);
  }

  assignTicket(ticketId: string, agentId: string): void {
    const users = this.auth.getUsers();
    const agent = users.find((u) => u.id === agentId);
    const now = new Date().toISOString();
    this.ticketsSignal.update((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        const reassign = !!t.assignedTo && t.assignedTo !== agentId;
        const updated: Ticket = { ...t, assignedTo: agentId, assignedToName: agent?.name || null, updatedAt: now };
        const entry: TicketHistoryEntry = {
          id: 'h-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          ticketId,
          action: reassign ? 'REASSIGNED' : 'ASSIGNED',
          description: reassign ? `Ticket reassigned to ${agent?.name}.` : `Ticket assigned to ${agent?.name}.`,
          performedBy: this.auth.currentUser()?.id || '',
          performedByName: this.auth.currentUser()?.name || 'System',
          createdAt: now,
        };
        updated.history = [...t.history, entry];
        // notify agent
        if (agent && !this.notifications.exists(agent.id, 'TICKET_ASSIGNED', ticketId)) {
          this.notifications.create(agent.id, 'TICKET_ASSIGNED', 'Ticket Assigned', `${updated.ticketNumber}: ${updated.title}`, ticketId, updated.ticketNumber);
        }
        return updated;
      })
    );
    this.persist();
  }

  changePriority(ticketId: string, priority: TicketPriority): void {
    const now = new Date().toISOString();
    this.ticketsSignal.update((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        const old = t.priority;
        const deadlines = this.sla.computeDeadlines(priority, t.createdAt);
        const updated: Ticket = { ...t, priority, slaResponseDeadline: deadlines.response, slaResolutionDeadline: deadlines.resolution, updatedAt: now };
        const entry: TicketHistoryEntry = {
          id: 'h-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          ticketId,
          action: 'PRIORITY_CHANGED',
          description: `Priority changed from ${old} to ${priority}.`,
          performedBy: this.auth.currentUser()?.id || '',
          performedByName: this.auth.currentUser()?.name || 'System',
          createdAt: now,
        };
        updated.history = [...t.history, entry];
        return updated;
      })
    );
    this.persist();
  }

  changeStatus(ticketId: string, status: TicketStatus): void {
    const now = new Date().toISOString();
    this.ticketsSignal.update((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        const old = t.status;
        const updated: Ticket = { ...t, status, updatedAt: now };
        if (status === 'Resolved' && !t.resolvedAt) updated.resolvedAt = now;
        if (status !== 'Resolved') updated.resolvedAt = null;
        const entry: TicketHistoryEntry = {
          id: 'h-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          ticketId,
          action: status === 'Resolved' ? 'RESOLVED' : 'STATUS_CHANGED',
          description: status === 'Resolved' ? `Ticket resolved.` : `Status changed from ${old} to ${status}.`,
          performedBy: this.auth.currentUser()?.id || '',
          performedByName: this.auth.currentUser()?.name || 'System',
          createdAt: now,
        };
        updated.history = [...t.history, entry];
        // notifications
        const requester = this.auth.getUsers().find((u) => u.id === t.requesterId);
        const assigned = t.assignedTo ? this.auth.getUsers().find((u) => u.id === t.assignedTo) : null;
        const type: any = status === 'Resolved' ? 'TICKET_RESOLVED' : 'TICKET_STATUS_CHANGED';
        const targets = [requester, assigned].filter(Boolean) as any[];
        targets.forEach((u) => {
          if (!this.notifications.exists(u.id, type, ticketId)) {
            this.notifications.create(u.id, type, status === 'Resolved' ? 'Ticket Resolved' : 'Status Updated', `${updated.ticketNumber}: ${status}`, ticketId, updated.ticketNumber);
          }
        });
        return updated;
      })
    );
    this.persist();
  }

  addComment(ticketId: string, content: string): void {
    const user = this.auth.currentUser();
    const now = new Date().toISOString();
    const comment: TicketComment = {
      id: 'c-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      ticketId,
      authorId: user?.id || '',
      authorName: user?.name || 'Unknown',
      content,
      createdAt: now,
    };
    this.ticketsSignal.update((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        const updated = { ...t, comments: [...t.comments, comment], updatedAt: now };
        const entry: TicketHistoryEntry = {
          id: 'h-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          ticketId,
          action: 'COMMENTED',
          description: `Comment added by ${comment.authorName}.`,
          performedBy: comment.authorId,
          performedByName: comment.authorName,
          createdAt: now,
        };
        updated.history = [...t.history, entry];
        // notify assigned agent and requester if not author
        const targets = new Set<string>();
        if (t.requesterId && t.requesterId !== comment.authorId) targets.add(t.requesterId);
        if (t.assignedTo && t.assignedTo !== comment.authorId) targets.add(t.assignedTo);
        targets.forEach((uid) => {
          if (!this.notifications.exists(uid, 'TICKET_COMMENTED', ticketId)) {
            this.notifications.create(uid, 'TICKET_COMMENTED', 'New Comment', `${t.ticketNumber}: ${comment.authorName} commented.`, ticketId, t.ticketNumber);
          }
        });
        return updated;
      })
    );
    this.persist();
  }

  deleteTicket(ticketId: string): void {
    this.ticketsSignal.update((list) => list.filter((t) => t.id !== ticketId));
    this.persist();
  }

  // SLA at-risk/breach notification generation (call periodically)
  checkSlaNotifications(): void {
    const now = Date.now();
    this.ticketsSignal().forEach((t) => {
      if (t.status === 'Resolved') return;
      const resDeadline = new Date(t.slaResolutionDeadline).getTime();
      const respDeadline = new Date(t.slaResponseDeadline).getTime();
      const assigned = t.assignedTo;
      const targets = new Set<string>();
      if (assigned) targets.add(assigned);
      if (t.requesterId) targets.add(t.requesterId);
      // breach
      if (now > resDeadline || now > respDeadline) {
        targets.forEach((uid) => {
          if (!this.notifications.exists(uid, 'SLA_BREACHED', t.id)) {
            this.notifications.create(uid, 'SLA_BREACHED', 'SLA Breached', `${t.ticketNumber} has breached SLA.`, t.id, t.ticketNumber);
          }
        });
      } else {
        // at risk: within 20% of resolution window remaining
        const created = new Date(t.createdAt).getTime();
        const total = resDeadline - created;
        const remaining = resDeadline - now;
        if (remaining <= total * 0.2) {
          targets.forEach((uid) => {
            if (!this.notifications.exists(uid, 'SLA_AT_RISK', t.id)) {
              this.notifications.create(uid, 'SLA_AT_RISK', 'SLA At Risk', `${t.ticketNumber} is at risk of SLA breach.`, t.id, t.ticketNumber);
            }
          });
        }
      }
    });
  }
}