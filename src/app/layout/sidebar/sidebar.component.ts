import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_NAV } from '../../core/constants';

interface NavItem { key: string; label: string; icon: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="brand">
        <span class="logo">ITSD</span>
        @if (!collapsed) { <span class="brand-text">Service Desk</span> }
      </div>
      <nav>
        @for (item of navItems; track item.key) {
          <a [routerLink]="item.route" routerLinkActive="active" class="nav-item" [title]="item.label">
            <span class="icon">{{ item.icon }}</span>
            @if (!collapsed) { <span class="label">{{ item.label }}</span> }
          </a>
        }
      </nav>
      <button class="collapse-btn" (click)="toggle.emit()">{{ collapsed ? '»' : '«' }}</button>
    </aside>
  `,
  styles: [`
    .sidebar { width:240px; background:#0F172A; color:#fff; display:flex; flex-direction:column; height:100vh; transition:width .2s; }
    .sidebar.collapsed { width:64px; }
    .brand { display:flex; align-items:center; gap:10px; padding:16px; font-weight:700; font-size:18px; border-bottom:1px solid #1E293B; }
    .logo { background:#2563EB; padding:4px 8px; border-radius:6px; font-size:14px; }
    nav { flex:1; padding:8px; display:flex; flex-direction:column; gap:4px; overflow-y:auto; }
    .nav-item { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:8px; color:#CBD5E1; text-decoration:none; font-size:14px; }
    .nav-item:hover { background:#1E293B; color:#fff; }
    .nav-item.active { background:#2563EB; color:#fff; }
    .icon { width:20px; text-align:center; }
    .collapse-btn { background:#1E293B; color:#fff; border:none; padding:8px; cursor:pointer; }
  `],
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() toggle = new EventEmitter<void>();

  get navItems(): NavItem[] {
    const u = this.auth.currentUser();
    const keys = u ? (ROLE_NAV[u.role] || []) : [];
    const all: NavItem[] = [
      { key: 'dashboard', label: 'Dashboard', icon: '📊', route: '/dashboard' },
      { key: 'tickets', label: 'Tickets', icon: '🎫', route: '/tickets' },
      { key: 'create-ticket', label: 'Create Ticket', icon: '➕', route: '/tickets/create' },
      { key: 'employees', label: 'Employees', icon: '👥', route: '/employees' },
      { key: 'sla', label: 'SLA Monitoring', icon: '⏱️', route: '/sla' },
      { key: 'reports', label: 'Reports', icon: '📈', route: '/reports' },
      { key: 'knowledge', label: 'Knowledge Base', icon: '📚', route: '/knowledge' },
      { key: 'notifications', label: 'Notifications', icon: '🔔', route: '/notifications' },
    ];
    return all.filter((n) => keys.includes(n.key));
  }

  constructor(public auth: AuthService) {}
}