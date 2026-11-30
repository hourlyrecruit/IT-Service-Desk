import { Component, inject, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TicketService } from '../../../core/services/ticket.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { SlaService } from '../../../core/services/sla.service';
import { Ticket, TicketPriority, TicketStatus } from '../../../core/models';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../../../core/constants';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge.component';
import { SlaStateBadgeComponent } from '../../../shared/components/sla-state-badge.component';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, StatusBadgeComponent, PriorityBadgeComponent, SlaStateBadgeComponent, DatePipe],
  template: `
    <div class="page">
      <div class="header-row">
        <h1>Tickets</h1>
        <a routerLink="/tickets/create" class="btn">+ Create Ticket</a>
      </div>

      <div class="filters">
        <input placeholder="Search tickets..." [formControl]="searchCtrl" />
        <select [formControl]="statusCtrl">
          <option value="">All Status</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select [formControl]="priorityCtrl">
          <option value="">All Priority</option>
          @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
        </select>
        <select [formControl]="categoryCtrl">
          <option value="">All Category</option>
          @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
        <select [formControl]="assigneeCtrl">
          <option value="">All Assignees</option>
          @for (a of agents; track a.id) { <option [value]="a.id">{{ a.name }}</option> }
        </select>
        <select [formControl]="sortCtrl">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="priority">Priority</option>
        </select>
        <button class="secondary" (click)="clearFilters()">Clear</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Title</th><th>Requester</th><th>Category</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Created</th><th>SLA</th>
            </tr>
          </thead>
          <tbody>
            @for (t of paged(); track t.id) {
              <tr>
                <td><a [routerLink]="['/tickets', t.id]">{{ t.ticketNumber }}</a></td>
                <td>{{ t.title }}</td>
                <td>{{ t.requesterName }}</td>
                <td>{{ t.category }}</td>
                <td><app-priority-badge [priority]="t.priority" /></td>
                <td><app-status-badge [status]="t.status" /></td>
                <td>{{ t.assignedToName || 'Unassigned' }}</td>
                <td>{{ t.createdAt | date:'shortDate' }}</td>
                <td><app-sla-state-badge [state]="slaState(t)" /></td>
              </tr>
            }
            @if (paged().length === 0) { <tr><td colspan="9" class="empty">No tickets found</td></tr> }
          </tbody>
        </table>
      </div>

      <div class="pagination">
        <button (click)="prevPage()" [disabled]="page() === 1">Prev</button>
        <span>Page {{ page() }} of {{ totalPages() }}</span>
        <button (click)="nextPage()" [disabled]="page() === totalPages()">Next</button>
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0; }
    .header-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
    .btn { background:#2563EB; color:#fff; padding:8px 14px; border-radius:8px; text-decoration:none; font-size:14px; font-weight:600; }
    .filters { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
    .filters input, .filters select { padding:8px; border:1px solid #E2E8F0; border-radius:8px; font-size:13px; }
    .filters input { min-width:200px; }
    .secondary { background:#E2E8F0; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; }
    .table-wrap { background:#fff; border:1px solid #E2E8F0; border-radius:10px; overflow:auto; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:8px 10px; border-bottom:1px solid #E2E8F0; text-align:left; white-space:nowrap; }
    th { background:#F1F5F9; color:#334155; font-weight:600; }
    a { color:#2563EB; text-decoration:none; }
    .empty { text-align:center; color:#94A3B8; padding:20px; }
    .pagination { display:flex; align-items:center; gap:12px; margin-top:12px; }
    .pagination button { padding:6px 12px; border:1px solid #E2E8F0; background:#fff; border-radius:6px; cursor:pointer; }
    .pagination button:disabled { opacity:.5; cursor:not-allowed; }
  `],
})
export class TicketListComponent {
  private tickets = inject(TicketService);
  private users = inject(UserService);
  private auth = inject(AuthService);
  private sla = inject(SlaService);
  private fb = inject(FormBuilder);

  searchCtrl = this.fb.control('');
  statusCtrl = this.fb.control('');
  priorityCtrl = this.fb.control('');
  categoryCtrl = this.fb.control('');
  assigneeCtrl = this.fb.control('');
  sortCtrl = this.fb.control('newest');

  statuses = TICKET_STATUSES;
  priorities = TICKET_PRIORITIES;
  categories = TICKET_CATEGORIES;
  agents = this.users.all().filter((u) => u.role === 'SUPPORT_AGENT');

  page = signal(1);
  pageSize = 10;
  private refreshTick = signal(0);

  constructor() {
    [this.searchCtrl, this.statusCtrl, this.priorityCtrl, this.categoryCtrl, this.assigneeCtrl, this.sortCtrl].forEach((c) => {
      c.valueChanges.subscribe(() => { this.refreshTick.update((v) => v + 1); this.page.set(1); });
    });
  }

  filtered = computed(() => {
    this.refreshTick();
    let list = [...this.tickets.tickets()];
    const search = (this.searchCtrl.value || '').toLowerCase();
    const status = this.statusCtrl.value;
    const priority = this.priorityCtrl.value;
    const category = this.categoryCtrl.value;
    const assignee = this.assigneeCtrl.value;
    if (search) list = list.filter((t) => t.title.toLowerCase().includes(search) || t.ticketNumber.toLowerCase().includes(search) || t.requesterName.toLowerCase().includes(search));
    if (status) list = list.filter((t) => t.status === status);
    if (priority) list = list.filter((t) => t.priority === priority);
    if (category) list = list.filter((t) => t.category === category);
    if (assignee) list = list.filter((t) => t.assignedTo === assignee);
    const sort = this.sortCtrl.value;
    if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    else if (sort === 'priority') {
      const order: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      list.sort((a, b) => order[a.priority] - order[b.priority]);
    } else list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  paged = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  slaState(t: Ticket): string {
    return this.sla.evaluate(t).state;
  }

  clearFilters(): void {
    this.searchCtrl.setValue('');
    this.statusCtrl.setValue('');
    this.priorityCtrl.setValue('');
    this.categoryCtrl.setValue('');
    this.assigneeCtrl.setValue('');
    this.sortCtrl.setValue('newest');
    this.page.set(1);
  }

  prevPage(): void { if (this.page() > 1) this.page.update((p) => p - 1); }
  nextPage(): void { if (this.page() < this.totalPages()) this.page.update((p) => p + 1); }
}
