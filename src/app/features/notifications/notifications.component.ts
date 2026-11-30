import { Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { TicketService } from '../../core/services/ticket.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page">
      <div class="header-row">
        <h1>Notifications</h1>
        <button class="secondary" (click)="markAll()">Mark all as read</button>
      </div>
      <div class="list">
        @for (n of items(); track n.id) {
          <div class="item" [class.unread]="!n.read" (click)="open(n)">
            <div class="title">{{ n.title }}</div>
            <div class="msg">{{ n.message }}</div>
            <div class="meta">{{ n.createdAt | date:'short' }} · {{ n.type }}</div>
          </div>
        }
        @if (items().length === 0) { <div class="empty">No notifications.</div> }
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0; }
    .header-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
    .secondary { background:#E2E8F0; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; }
    .list { display:flex; flex-direction:column; gap:8px; }
    .item { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:12px; cursor:pointer; }
    .item.unread { border-left:4px solid #2563EB; background:#EFF6FF; }
    .title { font-weight:600; color:#0F172A; font-size:14px; }
    .msg { color:#334155; font-size:13px; margin-top:4px; }
    .meta { color:#94A3B8; font-size:11px; margin-top:6px; }
    .empty { color:#94A3B8; padding:20px; text-align:center; }
  `],
})
export class NotificationsComponent {
  private auth = inject(AuthService);
  private notif = inject(NotificationService);
  private tickets = inject(TicketService);
  private router = inject(Router);

  items = computed(() => {
    const u = this.auth.currentUser();
    return u ? this.notif.forUser(u.id) : [];
  });

  markAll(): void {
    const u = this.auth.currentUser();
    if (u) this.notif.markAllRead(u.id);
  }

  open(n: any): void {
    this.notif.markRead(n.id);
    if (n.ticketId) this.router.navigate(['/tickets', n.ticketId]);
  }
}
