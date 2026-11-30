import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TicketService } from '../../core/services/ticket.service';
import { SlaService } from '../../core/services/sla.service';
import { UserService } from '../../core/services/user.service';
import { Ticket } from '../../core/models';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../core/constants';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge.component';
import { SlaStateBadgeComponent } from '../../shared/components/sla-state-badge.component';

@Component({
  selector: 'app-sla',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, StatusBadgeComponent, PriorityBadgeComponent, SlaStateBadgeComponent, DatePipe],
  template: `
    <div class="page">
      <h1>SLA Monitoring</h1>
      <p class="note">Prototype uses calendar time (minutes) for all priorities. Business-hour accuracy not implemented; Medium/Low policies are approximated.</p>
      <div class="filters">
        <select [formControl]="priorityCtrl"><option value="">All Priority</option>@for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }</select>
        <select [formControl]="statusCtrl"><option value="">All Status</option>@for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }</select>
        <select [formControl]="stateCtrl"><option value="">All SLA States</option><option>On Track</option><option>At Risk</option><option>Breached</option><option>Resolved</option></select>
        <select [formControl]="assigneeCtrl"><option value="">All Assignees</option>@for (a of agents; track a.id) { <option [value]="a.id">{{ a.name }}</option> }</select>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Response Deadline</th><th>Resolution Deadline</th><th>Remaining</th><th>SLA State</th></tr></thead>
          <tbody>
            @for (t of filtered(); track t.id) {
              <tr>
                <td><a [routerLink]="['/tickets', t.id]">{{ t.ticketNumber }}</a></td>
                <td><app-priority-badge [priority]="t.priority" /></td>
                <td><app-status-badge [status]="t.status" /></td>
                <td>{{ t.assignedToName || 'Unassigned' }}</td>
                <td>{{ t.slaResponseDeadline | date:'short' }}</td>
                <td>{{ t.slaResolutionDeadline | date:'short' }}</td>
                <td>{{ remaining(t) }}</td>
                <td><app-sla-state-badge [state]="state(t)" /></td>
              </tr>
            }
            @if (filtered().length === 0) { <tr><td colspan="8" class="empty">No tickets</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0 0 8px; }
    .note { font-size:12px; color:#64748B; margin-bottom:12px; }
    .filters { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
    .filters select { padding:8px; border:1px solid #E2E8F0; border-radius:8px; font-size:13px; }
    .table-wrap { background:#fff; border:1px solid #E2E8F0; border-radius:10px; overflow:auto; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:8px 10px; border-bottom:1px solid #E2E8F0; }
    th { background:#F1F5F9; color:#334155; font-weight:600; }
    a { color:#2563EB; text-decoration:none; }
    .empty { text-align:center; color:#94A3B8; padding:20px; }
  `],
})
export class SlaComponent {
  private tickets = inject(TicketService);
  private sla = inject(SlaService);
  private users = inject(UserService);
  private fb = inject(FormBuilder);

  priorityCtrl = this.fb.control('');
  statusCtrl = this.fb.control('');
  stateCtrl = this.fb.control('');
  assigneeCtrl = this.fb.control('');

  priorities = TICKET_PRIORITIES;
  statuses = TICKET_STATUSES;
  agents = this.users.agents();

  refreshTick = signal(0);
  constructor() {
    [this.priorityCtrl, this.statusCtrl, this.stateCtrl, this.assigneeCtrl].forEach((c) => {
      c.valueChanges.subscribe(() => this.refreshTick.update((v) => v + 1));
    });
  }

  filtered = computed(() => {
    this.refreshTick();
    let list = [...this.tickets.tickets()];
    const p = this.priorityCtrl.value;
    const s = this.statusCtrl.value;
    const st = this.stateCtrl.value;
    const a = this.assigneeCtrl.value;
    if (p) list = list.filter((t) => t.priority === p);
    if (s) list = list.filter((t) => t.status === s);
    if (a) list = list.filter((t) => t.assignedTo === a);
    if (st) list = list.filter((t) => this.sla.evaluate(t).state === st);
    return list;
  });

  state(t: Ticket): string { return this.sla.evaluate(t).state; }
  remaining(t: Ticket): string {
    const s = this.sla.evaluate(t);
    if (t.status === 'Resolved') return 'Resolved';
    const ms = s.remainingResolutionMs;
    if (ms <= 0) return 'Breached';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  }
}
