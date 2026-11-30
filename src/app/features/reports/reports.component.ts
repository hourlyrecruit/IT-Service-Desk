import { Component, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TicketService } from '../../core/services/ticket.service';
import { UserService } from '../../core/services/user.service';
import { SlaService } from '../../core/services/sla.service';
import { Ticket } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>Reports</h1>
      <div class="tabs">
        @for (tab of tabs; track tab) {
          <button [class.active]="activeTab() === tab" (click)="activeTab.set(tab)">{{ tab }}</button>
        }
      </div>

      <div class="filters">
        <label>From</label><input type="date" [formControl]="fromCtrl" />
        <label>To</label><input type="date" [formControl]="toCtrl" />
        <label>Category</label>
        <select [formControl]="catCtrl"><option value="">All</option>@for (c of categories; track c) { <option [value]="c">{{ c }}</option> }</select>
      </div>

      @if (activeTab() === 'Ticket Volume') {
        <div class="panel">
          <h3>Ticket Volume by Status</h3>
          @for (r of volumeByStatus(); track r.label) { <div class="bar-row"><span class="bar-label">{{ r.label }}</span><div class="bar-track"><div class="bar-fill" [style.width.%]="r.pct" [style.background]="r.color"></div></div><span class="bar-val">{{ r.value }}</span></div> }
        </div>
        <div class="panel">
          <h3>Ticket Volume by Day (last 14)</h3>
          <div class="trend">@for (d of volumeTrend(); track d.label) { <div class="trend-col"><div class="trend-bar" [style.height.px]="d.h"></div><div class="trend-label">{{ d.label }}</div></div> }</div>
        </div>
      }
      @if (activeTab() === 'Priority Distribution') {
        <div class="panel">
          <h3>Priority Distribution</h3>
          @for (r of priorityDist(); track r.label) { <div class="bar-row"><span class="bar-label">{{ r.label }}</span><div class="bar-track"><div class="bar-fill" [style.width.%]="r.pct" [style.background]="r.color"></div></div><span class="bar-val">{{ r.value }}</span></div> }
        </div>
      }
      @if (activeTab() === 'Category Report') {
        <div class="panel">
          <h3>Tickets by Category</h3>
          @for (r of categoryDist(); track r.label) { <div class="bar-row"><span class="bar-label">{{ r.label }}</span><div class="bar-track"><div class="bar-fill" [style.width.%]="r.pct" style="background:#2563EB"></div></div><span class="bar-val">{{ r.value }}</span></div> }
        </div>
      }
      @if (activeTab() === 'Resolution Performance') {
        <div class="panel">
          <h3>Average Resolution Time by Priority</h3>
          <table><thead><tr><th>Priority</th><th>Avg Resolution (hrs)</th><th>Resolved Count</th></tr></thead><tbody>
            @for (r of resolutionPerf(); track r.priority) { <tr><td>{{ r.priority }}</td><td>{{ r.avgHrs }}</td><td>{{ r.count }}</td></tr> }
          </tbody></table>
        </div>
      }
      @if (activeTab() === 'SLA Performance') {
        <div class="panel">
          <h3>SLA Performance</h3>
          <div class="stats">
            <div class="stat"><div class="label">Total</div><div class="val">{{ slaTotal() }}</div></div>
            <div class="stat"><div class="label">On Track</div><div class="val">{{ slaOnTrack() }}</div></div>
            <div class="stat"><div class="label">Breached</div><div class="val breach">{{ slaBreached() }}</div></div>
            <div class="stat"><div class="label">Compliance %</div><div class="val">{{ slaCompliance() }}%</div></div>
          </div>
        </div>
      }
      @if (activeTab() === 'Agent Workload') {
        <div class="panel">
          <h3>Agent Workload</h3>
          @for (r of agentWorkload(); track r.name) { <div class="bar-row"><span class="bar-label">{{ r.name }}</span><div class="bar-track"><div class="bar-fill" [style.width.%]="r.pct" style="background:#2563EB"></div></div><span class="bar-val">{{ r.value }}</span></div> }
        </div>
      }
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0 0 16px; }
    .tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
    .tabs button { padding:8px 14px; border:1px solid #E2E8F0; background:#fff; border-radius:8px; cursor:pointer; font-size:13px; }
    .tabs button.active { background:#2563EB; color:#fff; border-color:#2563EB; }
    .filters { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:16px; background:#fff; padding:12px; border:1px solid #E2E8F0; border-radius:10px; }
    .filters label { font-size:12px; color:#64748B; }
    .filters input, .filters select { padding:6px 8px; border:1px solid #E2E8F0; border-radius:6px; font-size:13px; }
    .panel { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; margin-bottom:16px; }
    .panel h3 { margin:0 0 12px; font-size:15px; color:#0F172A; }
    .bar-row { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
    .bar-label { width:100px; font-size:13px; color:#334155; }
    .bar-track { flex:1; height:10px; background:#E2E8F0; border-radius:999px; overflow:hidden; }
    .bar-fill { height:100%; border-radius:999px; }
    .bar-val { width:30px; text-align:right; font-size:13px; }
    .trend { display:flex; align-items:flex-end; gap:6px; height:120px; }
    .trend-col { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; }
    .trend-bar { width:100%; background:#2563EB; border-radius:4px 4px 0 0; min-height:2px; }
    .trend-label { font-size:10px; color:#64748B; margin-top:4px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:8px; border-bottom:1px solid #E2E8F0; text-align:left; }
    th { background:#F1F5F9; color:#334155; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px; }
    .stat { background:#F8FAFC; border-radius:8px; padding:12px; text-align:center; }
    .stat .label { font-size:12px; color:#64748B; }
    .stat .val { font-size:22px; font-weight:700; color:#0F172A; }
    .stat .val.breach { color:#B91C1C; }
  `],
})
export class ReportsComponent {
  private tickets = inject(TicketService);
  private users = inject(UserService);
  private sla = inject(SlaService);
  private fb = inject(FormBuilder);

  activeTab = signal('Ticket Volume');
  tabs = ['Ticket Volume', 'Priority Distribution', 'Category Report', 'Resolution Performance', 'SLA Performance', 'Agent Workload'];

  fromCtrl = this.fb.control('');
  toCtrl = this.fb.control('');
  catCtrl = this.fb.control('');

  refreshTick = signal(0);
  constructor() {
    [this.fromCtrl, this.toCtrl, this.catCtrl].forEach((c) => c.valueChanges.subscribe(() => this.refreshTick.update((v) => v + 1)));
  }

  categories = ['Hardware', 'Software', 'Network', 'Email', 'Account Access', 'Security', 'Other'];

  filteredTickets = computed(() => {
    this.refreshTick();
    let list = [...this.tickets.tickets()];
    const from = this.fromCtrl.value;
    const to = this.toCtrl.value;
    const cat = this.catCtrl.value;
    if (from) list = list.filter((t) => t.createdAt.slice(0, 10) >= from);
    if (to) list = list.filter((t) => t.createdAt.slice(0, 10) <= to);
    if (cat) list = list.filter((t) => t.category === cat);
    return list;
  });

  volumeByStatus = computed(() => {
    const all = this.filteredTickets();
    const statuses = ['Open', 'In Progress', 'Resolved'];
    const colors = ['#1D4ED8', '#B45309', '#15803D'];
    const max = Math.max(1, all.length);
    return statuses.map((s, i) => ({ label: s, value: all.filter((t) => t.status === s).length, pct: (all.filter((t) => t.status === s).length / max) * 100, color: colors[i] }));
  });

  volumeTrend = computed(() => {
    const all = this.filteredTickets();
    const days: { label: string; value: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ label: d.toLocaleDateString('en', { day: 'numeric' }), value: all.filter((t) => t.createdAt.slice(0, 10) === key).length });
    }
    const max = Math.max(1, ...days.map((d) => d.value));
    return days.map((d) => ({ label: d.label, h: (d.value / max) * 100 }));
  });

  priorityDist = computed(() => {
    const all = this.filteredTickets();
    const priorities = ['Critical', 'High', 'Medium', 'Low'];
    const colors = ['#B91C1C', '#C2410C', '#A16207', '#0369A1'];
    const max = Math.max(1, all.length);
    return priorities.map((p, i) => ({ label: p, value: all.filter((t) => t.priority === p).length, pct: (all.filter((t) => t.priority === p).length / max) * 100, color: colors[i] }));
  });

  categoryDist = computed(() => {
    const all = this.filteredTickets();
    const cats = this.categories;
    const max = Math.max(1, all.length);
    return cats.map((c) => ({ label: c, value: all.filter((t) => t.category === c).length, pct: (all.filter((t) => t.category === c).length / max) * 100 }));
  });

  resolutionPerf = computed(() => {
    const all = this.filteredTickets().filter((t) => t.status === 'Resolved' && t.resolvedAt);
    const priorities = ['Critical', 'High', 'Medium', 'Low'];
    return priorities.map((p) => {
      const subset = all.filter((t) => t.priority === p);
      const avg = subset.length ? subset.reduce((acc, t) => acc + (new Date(t.resolvedAt!).getTime() - new Date(t.createdAt).getTime()), 0) / subset.length / 3600000 : 0;
      return { priority: p, avgHrs: avg.toFixed(2), count: subset.length };
    });
  });

  slaTotal = computed(() => this.filteredTickets().length);
  slaOnTrack = computed(() => this.filteredTickets().filter((t) => t.status !== 'Resolved' && this.sla.evaluate(t).state !== 'Breached').length);
  slaBreached = computed(() => this.filteredTickets().filter((t) => t.status !== 'Resolved' && this.sla.evaluate(t).state === 'Breached').length);
  slaCompliance = computed(() => {
    const total = this.slaTotal();
    if (!total) return 100;
    const breached = this.slaBreached();
    return Math.round(((total - breached) / total) * 100);
  });

  agentWorkload = computed(() => {
    const all = this.filteredTickets();
    const agents = this.users.all().filter((u) => u.role === 'SUPPORT_AGENT');
    const max = Math.max(1, ...agents.map((a) => all.filter((t) => t.assignedTo === a.id).length));
    return agents.map((a) => ({ name: a.name, value: all.filter((t) => t.assignedTo === a.id).length, pct: (all.filter((t) => t.assignedTo === a.id).length / max) * 100 }));
  });
}
