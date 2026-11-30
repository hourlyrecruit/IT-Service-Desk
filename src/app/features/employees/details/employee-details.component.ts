import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { TicketService } from '../../../core/services/ticket.service';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    @if (user(); as u) {
      <div class="page">
        <a routerLink="/employees" class="back">← Back</a>
        <h1>{{ u.name }}</h1>
        <div class="panel">
          <div class="row"><span>Email</span>{{ u.email }}</div>
          <div class="row"><span>Department</span>{{ u.department }}</div>
          <div class="row"><span>Role</span>{{ u.role }}</div>
          <div class="row"><span>Status</span>{{ u.active ? 'Active' : 'Inactive' }}</div>
          <div class="row"><span>Created</span>{{ u.createdAt | date:'medium' }}</div>
        </div>
        <div class="panel">
          <h3>Assigned Tickets ({{ assignedCount() }})</h3>
          <ul>
            @for (t of assignedTickets(); track t.id) {
              <li><a [routerLink]="['/tickets', t.id]">{{ t.ticketNumber }} — {{ t.title }}</a> ({{ t.status }})</li>
            }
            @if (assignedTickets().length === 0) { <li class="empty">None</li> }
          </ul>
        </div>
      </div>
    } @else {
      <div class="empty">Employee not found.</div>
    }
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:4px 0 16px; }
    .back { color:#2563EB; text-decoration:none; font-size:13px; }
    .panel { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; margin-bottom:16px; }
    .panel h3 { margin:0 0 12px; font-size:15px; color:#0F172A; }
    .row { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #F1F5F9; font-size:13px; }
    .row span:first-child { color:#64748B; }
    ul { list-style:none; padding:0; margin:0; }
    li { padding:6px 0; border-bottom:1px solid #F1F5F9; font-size:13px; }
    a { color:#2563EB; text-decoration:none; }
    .empty { color:#94A3B8; }
  `],
})
export class EmployeeDetailsComponent {
  private route = inject(ActivatedRoute);
  private users = inject(UserService);
  private tickets = inject(TicketService);

  id = this.route.snapshot.paramMap.get('id') || '';
  user = computed(() => this.users.getById(this.id));
  assignedTickets = computed(() => this.tickets.tickets().filter((t) => t.assignedTo === this.id));
  assignedCount = computed(() => this.assignedTickets().length);
}