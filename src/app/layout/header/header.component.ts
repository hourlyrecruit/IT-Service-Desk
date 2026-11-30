import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="header">
      <div class="left">
        <button class="menu-btn" (click)="menuToggle.emit()">☰</button>
        <h2 class="title">{{ title }}</h2>
      </div>
      <div class="right">
        <a routerLink="/notifications" class="notif-btn" title="Notifications">
          🔔
          @if (unread() > 0) { <span class="badge">{{ unread() }}</span> }
        </a>
        <div class="profile" (click)="toggleProfile()">
          <span class="avatar">{{ initials }}</span>
          <span class="name">{{ user?.name }}</span>
          @if (profileOpen) {
            <div class="dropdown">
              <div class="dd-item muted">{{ user?.email }}</div>
              <div class="dd-item muted">{{ user?.role }}</div>
              <button class="dd-item" (click)="logout()">Logout</button>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header { display:flex; align-items:center; justify-content:space-between; padding:12px 20px; background:#fff; border-bottom:1px solid #E2E8F0; position:sticky; top:0; z-index:10; }
    .left { display:flex; align-items:center; gap:12px; }
    .menu-btn { display:none; background:none; border:1px solid #E2E8F0; padding:6px 10px; border-radius:6px; cursor:pointer; }
    .title { font-size:18px; margin:0; color:#0F172A; }
    .right { display:flex; align-items:center; gap:16px; }
    .notif-btn { position:relative; text-decoration:none; font-size:20px; }
    .notif-btn .badge { position:absolute; top:-6px; right:-8px; background:#DC2626; color:#fff; font-size:10px; padding:2px 6px; border-radius:999px; }
    .profile { position:relative; display:flex; align-items:center; gap:8px; cursor:pointer; }
    .avatar { width:32px; height:32px; border-radius:50%; background:#2563EB; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:600; font-size:13px; }
    .name { font-size:14px; color:#0F172A; }
    .dropdown { position:absolute; right:0; top:40px; background:#fff; border:1px solid #E2E8F0; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,.1); min-width:180px; z-index:20; }
    .dd-item { display:block; width:100%; text-align:left; padding:10px 14px; border:none; background:none; cursor:pointer; font-size:14px; }
    .dd-item:hover { background:#F1F5F9; }
    .muted { color:#64748B; font-size:12px; }
    @media (max-width:768px) { .menu-btn { display:block; } .name { display:none; } }
  `],
})
export class HeaderComponent {
  @Output() menuToggle = new EventEmitter<void>();
  title = 'Dashboard';
  profileOpen = false;
  private auth = inject(AuthService);
  private notif = inject(NotificationService);
  private router = inject(Router);

  get user() { return this.auth.currentUser(); }
  get initials(): string {
    const n = this.user?.name || '';
    return n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  }
  unread(): number { return this.notif.unreadCount(); }

  toggleProfile(): void { this.profileOpen = !this.profileOpen; }
  logout(): void { this.profileOpen = false; this.auth.logout(); }
}
