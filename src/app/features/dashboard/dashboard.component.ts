import { Component, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { TicketService } from '../../core/services/ticket.service';
import { UserService } from '../../core/services/user.service';
import { SlaService } from '../../core/services/sla.service';
import { AuthService } from '../../core/services/auth.service';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

const DAY = 86400000;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, PriorityBadgeComponent, StatusBadgeComponent],
  template: `
    <div class="pg">
      <!-- WELCOME BANNER -->
      <section class="hero">
        <div>
          <p class="gm">{{ greeting }}, {{ userName }} 👋</p>
          <h1>IT Service Desk</h1>
          <p class="sub">Monitor tickets, SLA performance and team workload at a glance.</p>
        </div>
        <svg viewBox="0 0 360 150" aria-hidden="true">
          <circle cx="70" cy="110" r="46" fill="#fff" opacity=".35"/>
          <circle cx="300" cy="40" r="5" fill="#fff" opacity=".6"/><circle cx="150" cy="30" r="4" fill="#fff" opacity=".6"/>
          <rect x="20" y="28" width="96" height="62" rx="10" fill="#fff"/>
          <rect x="32" y="42" width="12" height="10" rx="3" fill="#8F7BEF"/><rect x="52" y="44" width="52" height="5" rx="2.5" fill="#C7C2F5"/>
          <rect x="32" y="62" width="12" height="10" rx="3" fill="#8F7BEF"/><rect x="52" y="64" width="40" height="5" rx="2.5" fill="#C7C2F5"/>
          <path d="M190 140 C190 100 210 82 232 82 C254 82 274 100 274 140 Z" fill="#6D4AE0"/>
          <circle cx="232" cy="56" r="18" fill="#F5C9A8"/>
          <path d="M214 54 C214 36 250 34 250 54 C244 46 224 46 214 54Z" fill="#1E293B"/>
          <path d="M212 56 C212 32 252 32 252 56" fill="none" stroke="#6D4AE0" stroke-width="4"/>
          <rect x="208" y="54" width="8" height="14" rx="4" fill="#6D4AE0"/><rect x="248" y="54" width="8" height="14" rx="4" fill="#6D4AE0"/>
          <path d="M212 66 Q214 78 228 76" stroke="#6D4AE0" stroke-width="3" fill="none"/>
          <rect x="196" y="114" width="72" height="28" rx="4" fill="#1E293B"/><circle cx="232" cy="128" r="3" fill="#fff"/>
          <path d="M312 140 h28 l-4 -22 h-20z" fill="#7C5CE6"/>
          <ellipse cx="326" cy="96" rx="9" ry="22" fill="#22A06B"/>
          <ellipse cx="312" cy="104" rx="8" ry="18" fill="#34B87F" transform="rotate(-25 312 104)"/>
          <ellipse cx="340" cy="104" rx="8" ry="18" fill="#1F8F5F" transform="rotate(25 340 104)"/>
        </svg>
      </section>

      <!-- STAT CARDS -->
      <div class="stats">
        @for (s of stats(); track s.label) {
          <div class="card">
            <div class="st">
              <div class="ic" [class]="'ic ' + s.tone">{{ s.icon }}</div>
              <div><div class="num">{{ s.value }}</div><div class="lbl">{{ s.label }}</div></div>
            </div>
            <div class="dl">
              <span class="chip" [class.good]="s.good" [class.bad]="!s.good">{{ s.arrow }} {{ s.text }}</span>
              <span>vs last 7 days</span>
            </div>
          </div>
        }
      </div>

      <!-- STATUS / PRIORITY / AGENTS -->
      <div class="r3">
        <div class="card">
          <h3><i>🎫</i> Tickets by Status</h3>
          <div class="donut">
            <div class="dn">
              <svg viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="54" fill="none" stroke="#EEF0F6" stroke-width="16"/>
                @for (s of status().items; track s.label) {
                  <circle cx="70" cy="70" r="54" fill="none" stroke-width="16" transform="rotate(-90 70 70)"
                    [attr.stroke]="s.color" [attr.stroke-dasharray]="s.dash" [attr.stroke-dashoffset]="s.off"/>
                }
              </svg>
              <div><b>{{ status().total }}</b>Tickets</div>
            </div>
            <div class="lg">
              @for (s of status().items; track s.label) {
                <div><span class="dot" [style.background]="s.color"></span><span>{{ s.label }}</span><em>{{ s.v }} ({{ s.pct }}%)</em></div>
              }
            </div>
          </div>
        </div>

        <div class="card">
          <h3><i>🚩</i> Tickets by Priority</h3>
          @for (p of priority(); track p.label) {
            <div class="pri">
              <span class="sq" [style.background]="p.color"></span><span>{{ p.label }}</span>
              <div class="trk"><s [style.width.%]="p.pct" [style.background]="p.color"></s></div>
              <em>{{ p.v }} ({{ p.pct }}%)</em>
            </div>
          }
        </div>

        <div class="card">
          <h3><i>👥</i> Agent Workload</h3>
          @for (a of agents(); track a.name) {
            <div class="ag">
              <span class="av" [style.background]="a.color">{{ a.name[0] }}</span>
              <div class="agm"><b>{{ a.name }}</b><div class="trk"><s [style.width.%]="a.pct"></s></div></div>
              <em>{{ a.value }} {{ a.value === 1 ? 'Ticket' : 'Tickets' }}</em>
            </div>
          }
          @if (agents().length === 0) { <div class="mut">No agents</div> }
        </div>
      </div>

      <!-- TREND / RECENT -->
      <div class="r2">
        <div class="card">
          <h3><i>📈</i> Ticket Creation Trend (Last 7 Days)</h3>
          <svg class="chart" viewBox="0 0 560 220">
            <defs>
              <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#6D4AE0" stop-opacity=".25"/><stop offset="1" stop-color="#6D4AE0" stop-opacity="0"/>
              </linearGradient>
            </defs>
            @for (t of chart().ticks; track t.label) {
              <line x1="34" x2="546" [attr.y1]="t.y" [attr.y2]="t.y" stroke="#E8EAF2"/>
              <text x="26" text-anchor="end" font-size="12" fill="#475569" [attr.y]="t.y + 4">{{ t.label }}</text>
            }
            @for (p of chart().pts; track $index) {
              <line y1="14" y2="190" stroke="#F1F2F8" [attr.x1]="p.x" [attr.x2]="p.x"/>
              <text text-anchor="middle" y="210" font-size="12" fill="#475569" [attr.x]="p.x">{{ p.label }}</text>
            }
            <path [attr.d]="chart().area" fill="url(#tg)"/>
            <path [attr.d]="chart().line" fill="none" stroke="#6D4AE0" stroke-width="2.5" stroke-linejoin="round"/>
            @for (p of chart().pts; track $index) {
              <circle r="5" fill="#fff" stroke="#6D4AE0" stroke-width="2.5" [attr.cx]="p.x" [attr.cy]="p.y"><title>{{ p.label }}: {{ p.v }}</title></circle>
            }
          </svg>
        </div>

        <div class="card">
          <h3><i>🕘</i> Recent Tickets</h3>
          <table>
            <thead><tr><th>Ticket #</th><th>Title</th><th>Priority</th><th>Status</th><th>Created</th></tr></thead>
            <tbody>
              @for (t of recent(); track t.id) {
                <tr>
                  <td><a [routerLink]="['/tickets', t.id]">{{ t.ticketNumber }}</a></td>
                  <td class="ttl">{{ t.title }}</td>
                  <td><app-priority-badge [priority]="t.priority" /></td>
                  <td><app-status-badge [status]="t.status" /></td>
                  <td class="mut2">{{ t.createdAt | date:'MMM d, h:mm a' }}</td>
                </tr>
              }
            </tbody>
          </table>
          @if (recent().length === 0) {
            <div class="empty">
              <div class="eb">🎫</div>
              <b>No tickets yet</b>
              <span>Tickets created will appear here.</span>
              <a routerLink="/tickets/create" class="btn">+ Create Ticket</a>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host{--pr:#6D4AE0;display:block}
    .pg{display:flex;flex-direction:column;gap:18px}
    .hero{display:flex;justify-content:space-between;align-items:center;gap:16px;background:linear-gradient(100deg,#EEF0FF,#E4E1FF 60%,#DAD5FB);border-radius:18px;padding:22px 32px;overflow:hidden}
    .gm{color:var(--pr);margin:0 0 4px;font-size:17px}
    h1{margin:0 0 6px;font-size:34px;letter-spacing:-.5px}
    .sub{margin:0;color:#334155}
    .hero svg{height:140px;flex:none}
    .card{background:#fff;border:1px solid #EEF0F6;border-radius:16px;box-shadow:0 4px 14px rgba(76,56,160,.07);padding:18px 20px;min-width:0}
    .stats{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
    .st{display:flex;align-items:center;gap:14px}
    .ic{width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none}
    .t-p{background:#EDE9FE}.t-b{background:#DBEAFE}.t-o{background:#FFEDD5}.t-g{background:#DCFCE7}.t-r{background:#FEE2E2}
    .num{font-size:28px;font-weight:700;line-height:1}.lbl{color:#475569;font-size:14px;margin-top:5px}
    .dl{margin-top:14px;padding-top:12px;border-top:1px solid #F1F5F9;font-size:12px;color:#64748B;display:flex;align-items:center;gap:8px}
    .chip{padding:2px 8px;border-radius:6px;font-weight:600}
    .chip.good{background:#DCFCE7;color:#15803D}.chip.bad{background:#FEE2E2;color:#B91C1C}
    .r3{display:grid;grid-template-columns:1.15fr 1.1fr 1fr;gap:16px}
    .r2{display:grid;grid-template-columns:1.05fr 1fr;gap:16px}
    h3{margin:0 0 18px;font-size:16px;display:flex;align-items:center;gap:8px}
    h3 i{font-style:normal;font-size:15px}
    em{font-style:normal;color:#475569;font-size:13px}
    .donut{display:flex;align-items:center;gap:24px}
    .dn{position:relative;width:150px;height:150px;flex:none}
    .dn svg{width:100%;height:100%}
    .dn div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;color:#475569}
    .dn b{font-size:26px;color:#0F172A}
    .lg{flex:1;display:flex;flex-direction:column;gap:14px;font-size:13px}
    .lg div{display:flex;align-items:center;gap:8px}.lg span:nth-child(2){flex:1}
    .dot{width:10px;height:10px;border-radius:50%}
    .pri{display:flex;align-items:center;gap:10px;margin-bottom:16px;font-size:13px}
    .pri>span:nth-child(2){width:52px}.pri em{width:62px;text-align:right}
    .sq{width:16px;height:16px;border-radius:4px;flex:none}
    .trk{flex:1;height:8px;border-radius:99px;background:#EEF0F6;overflow:hidden}
    .trk s{display:block;height:100%;border-radius:99px;background:var(--pr)}
    .ag{display:flex;align-items:center;gap:12px;margin-bottom:16px}
    .av{width:38px;height:38px;border-radius:50%;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}
    .agm{flex:1;font-size:14px}.agm .trk{margin-top:8px}
    .mut{color:#94A3B8;text-align:center;padding:12px}
    .chart{width:100%;height:auto}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th{background:#F3F1FF;color:var(--pr);text-align:left;padding:10px;font-size:12px}
    th:first-child{border-radius:8px 0 0 8px}th:last-child{border-radius:0 8px 8px 0}
    td{padding:10px;border-bottom:1px solid #F1F5F9}
    td a{color:var(--pr);font-weight:600;text-decoration:none}
    .ttl{max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .mut2{color:#64748B;white-space:nowrap}
    .empty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:22px 0 8px;font-size:13px;color:#64748B}
    .empty b{color:#0F172A;font-size:16px;margin-top:6px}
    .eb{width:56px;height:56px;border-radius:14px;background:#EDE9FE;display:flex;align-items:center;justify-content:center;font-size:26px}
    .btn{margin-top:12px;padding:9px 18px;border:1.5px solid var(--pr);border-radius:8px;color:var(--pr);font-weight:600;text-decoration:none}
    .btn:hover{background:var(--pr);color:#fff}
    @media (max-width:1180px){.stats{grid-template-columns:repeat(3,1fr)}.r3,.r2{grid-template-columns:1fr}}
    @media (max-width:640px){.stats{grid-template-columns:1fr 1fr}.hero{padding:20px}.hero svg{display:none}h1{font-size:28px}.donut{flex-direction:column}}
  `],
})
export class DashboardComponent implements OnInit {
  private tickets = inject(TicketService);
  private users = inject(UserService);
  private sla = inject(SlaService);
  private auth = inject(AuthService);

  get userName(): string { return this.auth.currentUser()?.name ?? ''; }
  get greeting(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  }

  /** % change: tickets in the last 7 days vs the 7 days before. */
  private delta(dates: (string | null)[]): number {
    const now = Date.now();
    let cur = 0, prev = 0;
    for (const d of dates) {
      if (!d) continue;
      const age = now - new Date(d).getTime();
      if (age < 7 * DAY) cur++;
      else if (age < 14 * DAY) prev++;
    }
    return prev === 0 ? (cur > 0 ? 100 : 0) : Math.round(((cur - prev) / prev) * 100);
  }

  stats = computed(() => {
    const all = this.tickets.tickets();
    const open = all.filter((t) => t.status === 'Open');
    const prog = all.filter((t) => t.status === 'In Progress');
    const done = all.filter((t) => t.status === 'Resolved');
    const bad = all.filter((t) => t.status !== 'Resolved' && this.sla.evaluate(t).state === 'Breached');
    const mk = (label: string, icon: string, tone: string, items: typeof all, dates: (string | null)[], isBad = false) => {
      const pct = this.delta(dates);
      return {
        label, icon, tone, value: items.length,
        text: (pct > 0 ? '+' : '') + pct + '%',
        arrow: pct >= 0 ? '↗' : '↘',
        good: isBad ? pct <= 0 : pct >= 0,
      };
    };
    return [
      mk('Total Tickets', '🎫', 't-p', all, all.map((t) => t.createdAt)),
      mk('Open', '📂', 't-b', open, open.map((t) => t.createdAt)),
      mk('In Progress', '🔄', 't-o', prog, prog.map((t) => t.createdAt)),
      mk('Resolved', '✅', 't-g', done, done.map((t) => t.resolvedAt ?? t.updatedAt)),
      mk('SLA Breached', '⚠️', 't-r', bad, bad.map((t) => t.createdAt), true),
    ];
  });

  status = computed(() => {
    const all = this.tickets.tickets();
    const total = all.length;
    const C = 2 * Math.PI * 54;
    const defs: [string, string][] = [['Open', '#6D4AE0'], ['In Progress', '#F59E0B'], ['Resolved', '#22C55E']];
    let acc = 0;
    const items = defs.map(([label, color]) => {
      const v = all.filter((t) => t.status === label).length;
      const len = total ? (v / total) * C : 0;
      const seg = { label, color, v, pct: total ? Math.round((v / total) * 100) : 0, dash: `${len} ${C - len}`, off: -acc };
      acc += len;
      return seg;
    });
    return { total, items };
  });

  priority = computed(() => {
    const all = this.tickets.tickets();
    const total = all.length;
    const defs: [string, string][] = [['Critical', '#F87171'], ['High', '#FBBF24'], ['Medium', '#38BDF8'], ['Low', '#4ADE80']];
    return defs.map(([label, color]) => {
      const v = all.filter((t) => t.priority === label).length;
      return { label, color, v, pct: total ? Math.round((v / total) * 100) : 0 };
    });
  });

  agents = computed(() => {
    const all = this.tickets.tickets();
    const palette = ['#60A5FA', '#C084FC', '#FBBF24', '#34D399', '#F472B6'];
    const list = this.users.all().filter((u) => u.role === 'SUPPORT_AGENT');
    const load = (id: string) => all.filter((t) => t.assignedTo === id && t.status !== 'Resolved').length;
    const max = Math.max(1, ...list.map((a) => load(a.id)));
    return list.map((a, i) => {
      const value = load(a.id);
      return { name: a.name.replace(/^Support Agent\s+/i, ''), value, pct: (value / max) * 100, color: palette[i % palette.length] };
    });
  });

  chart = computed(() => {
    const all = this.tickets.tickets();
    const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const days: { label: string; v: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), v: all.filter((t) => key(new Date(t.createdAt)) === key(d)).length });
    }
    const top = Math.max(10, Math.ceil(Math.max(...days.map((d) => d.v)) / 10) * 10);
    const L = 34, T = 14, W = 512, H = 176;
    const yOf = (v: number) => T + H - (v / top) * H;
    const pts = days.map((d, i) => ({ x: L + (i * W) / 6, y: yOf(d.v), label: d.label, v: d.v }));
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
    const area = `${line} L${pts[6].x},${T + H} L${pts[0].x},${T + H} Z`;
    const ticks = [0, 1, 2, 3, 4, 5].map((k) => ({ label: String((top / 5) * k), y: yOf((top / 5) * k) }));
    return { pts, line, area, ticks };
  });

  recent = computed(() => this.tickets.tickets().slice(0, 5));

  ngOnInit(): void {
    this.tickets.checkSlaNotifications?.();
  }
}