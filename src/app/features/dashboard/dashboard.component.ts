import { Component, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { TicketService } from '../../core/services/ticket.service';
import { UserService } from '../../core/services/user.service';
import { SlaService } from '../../core/services/sla.service';
import { Ticket } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page">
      <h1>Dashboard</h1>
      <div class="cards">
        <div class="card"><div class="label">Total Tickets</div><div class="val">{{ total() }}</div></div>
        <div class="card"><div class="label">Open</div><div class="val open">{{ open() }}</div></div>
        <div class="card"><div class="label">In Progress</div><div class="val prog">{{ inProgress() }}</div></div>
        <div class="card"><div class="label">Resolved</div><div class="val res">{{ resolved() }}</div></div>
        <div class="card"><div class="label">SLA Breached</div><div class="val breach">{{ breached() }}</div></div>
      </div>

      <div class="grid2">
        <div class="panel">
          <h3>By Status</h3>
          @for (s of statusBars(); track s.label) {
            <div class="bar-row">
              <span class="bar-label">{{ s.label }}</span>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="s.pct" [style.background]="s.color"></div></div>
              <span class="bar-val">{{ s.value }}</span>
            </div>
          }
        </div>
        <div class="panel">
          <h3>By Priority</h3>
          @for (p of priorityBars(); track p.label) {
            <div class="bar-row">
              <span class="bar-label">{{ p.label }}</span>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="p.pct" [style.background]="p.color"></div></div>
              <span class="bar-val">{{ p.value }}</span>
            </div>
          }
        </div>
      </div>

      <div class="grid2">
        <div class="panel">
          <h3>Ticket Creation Trend (last 7 days)</h3>
          <div class="trend">
            @for (d of trend(); track d.label) {
              <div class="trend-col">
                <div class="trend-bar" [style.height.px]="d.h"></div>
                <div class="trend-label">{{ d.label }}</div>
              </div>
            }
          </div>
        </div>
        <div class="panel">
          <h3>Agent Workload</h3>
          @for (a of agentWorkload(); track a.name) {
            <div class="bar-row">
              <span class="bar-label">{{ a.name }}</span>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="a.pct" style="background:#2563EB"></div></div>
              <span class="bar-val">{{ a.value }}</span>
            </div>
          }
          @if (agentWorkload().length === 0) { <div class="empty">No agents</div> }
        </div>
      </div>

      <div class="panel">
        <h3>Recent Tickets</h3>
        <table>
          <thead><tr><th>Number</th><th>Title</th><th>Priority</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>
            @for (t of recent(); track t.id) {
              <tr>
                <td><a [routerLink]="['/tickets', t.id]">{{ t.ticketNumber }}</a></td>
                <td>{{ t.title }}</td>
                <td>{{ t.priority }}</td>
                <td>{{ t.status }}</td>
                <td>{{ t.createdAt | date:'short' }}</td>
              </tr>
            }
            @if (recent().length === 0) { <tr><td colspan="5" class="empty">No tickets yet</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { }
    h1 { color:#0F172A; margin:0 0 16px; }
    .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:20px; }
    .card { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; }
    .label { font-size:13px; color:#64748B; }
    .val { font-size:28px; font-weight:700; color:#0F172A; margin-top:4px; }
    .val.open { color:#1D4ED8; } .val.prog { color:#B45309; } .val.res { color:#15803D; } .val.breach { color:#B91C1C; }
    .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
    @media (max-width:768px) { .grid2 { grid-template-columns:1fr; } }
    .panel { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; }
    .panel h3 { margin:0 0 12px; font-size:15px; color:#0F172A; }
    .bar-row { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
    .bar-label { width:90px; font-size:13px; color:#334155; }
    .bar-track { flex:1; height:10px; background:#E2E8F0; border-radius:999px; overflow:hidden; }
    .bar-fill { height:100%; border-radius:999px; transition:width .3s; }
    .bar-val { width:30px; text-align:right; font-size:13px; }
    .trend { display:flex; align-items:flex-end; gap:8px; height:120px; }
    .trend-col { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; }
    .trend-bar { width:100%; background:#2563EB; border-radius:4px 4px 0 0; min-height:2px; }
    .trend-label { font-size:11px; color:#64748B; margin-top:4px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:8px; border-bottom:1px solid #E2E8F0; text-align:left; }
    th { background:#F1F5F9; color:#334155; }
    .empty { color:#94A3B8; text-align:center; padding:12px; }
  `],
})
export class DashboardComponent implements OnInit {
  private tickets = inject(TicketService);
  private users = inject(UserService);
  private sla = inject(SlaService);

  total = computed(() => this.tickets.tickets().length);
  open = computed(() => this.tickets.tickets().filter((t) => t.status === 'Open').length);
  inProgress = computed(() => this.tickets.tickets().filter((t) => t.status === 'In Progress').length);
  resolved = computed(() => this.tickets.tickets().filter((t) => t.status === 'Resolved').length);
  breached = computed(() => this.tickets.tickets().filter((t) => {
    if (t.status === 'Resolved') return false;
    const s = this.sla.evaluate(t);
    return s.state === 'Breached';
  }).length);

  statusBars = computed(() => {
    const all = this.tickets.tickets();
    const statuses = ['Open', 'In Progress', 'Resolved'];
    const colors = ['#1D4ED8', '#B45309', '#15803D'];
    const max = Math.max(1, all.length);
    return statuses.map((s, i) => ({ label: s, value: all.filter((t) => t.status === s).length, pct: (all.filter((t) => t.status === s).length / max) * 100, color: colors[i] }));
  });

  priorityBars = computed(() => {
    const all = this.tickets.tickets();
    const priorities = ['Critical', 'High', 'Medium', 'Low'];
    const colors = ['#B91C1C', '#C2410C', '#A16207', '#0369A1'];
    const max = Math.max(1, all.length);
    return priorities.map((p, i) => ({ label: p, value: all.filter((t) => t.priority === p).length, pct: (all.filter((t) => t.priority === p).length / max) * 100, color: colors[i] }));
  });

  trend = computed(() => {
    const all = this.tickets.tickets();
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = all.filter((t) => t.createdAt.slice(0, 10) === key).length;
      days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), value: count });
    }
    const max = Math.max(1, ...days.map((d) => d.value));
    return days.map((d) => ({ label: d.label, h: (d.value / max) * 100 }));
  });

  agentWorkload = computed(() => {
    const all = this.tickets.tickets();
    const agents = this.users.all().filter((u) => u.role === 'SUPPORT_AGENT');
    const max = Math.max(1, ...agents.map((a) => all.filter((t) => t.assignedTo === a.id && t.status !== 'Resolved').length));
    return agents.map((a) => {
      const v = all.filter((t) => t.assignedTo === a.id && t.status !== 'Resolved').length;
      return { name: a.name, value: v, pct: (v / max) * 100 };
    });
  });

  recent = computed(() => this.tickets.tickets().slice(0, 8));

  ngOnInit(): void {
    this.tickets.checkSlaNotifications?.();
  }
}