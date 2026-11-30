import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketService } from '../../../core/services/ticket.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { SlaService } from '../../../core/services/sla.service';
import { Ticket, TicketStatus, TicketPriority } from '../../../core/models';
import { TICKET_STATUSES, TICKET_PRIORITIES } from '../../../core/constants';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge.component';
import { SlaStateBadgeComponent } from '../../../shared/components/sla-state-badge.component';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, StatusBadgeComponent, PriorityBadgeComponent, SlaStateBadgeComponent, DatePipe],
  template: `
    @if (ticket(); as t) {
      <div class="page">
        <div class="header-row">
          <div>
            <a routerLink="/tickets" class="back">← Back to tickets</a>
            <h1>{{ t.ticketNumber }} — {{ t.title }}</h1>
          </div>
          <app-status-badge [status]="t.status" />
        </div>

        <div class="grid">
          <div class="main-col">
            <div class="panel">
              <h3>Description</h3>
              <p class="desc">{{ t.description }}</p>
            </div>

            <div class="panel">
              <h3>Comments</h3>
              @for (c of t.comments; track c.id) {
                <div class="comment">
                  <div class="comment-head"><strong>{{ c.authorName }}</strong> <span class="muted">{{ c.createdAt | date:'short' }}</span></div>
                  <div class="comment-body">{{ c.content }}</div>
                </div>
              }
              @if (t.comments.length === 0) { <div class="empty">No comments yet.</div> }
              <form [formGroup]="commentForm" (ngSubmit)="addComment()" class="comment-form">
                <textarea formControlName="content" rows="3" placeholder="Add a comment..."></textarea>
                <button type="submit" [disabled]="commentForm.invalid">Post Comment</button>
              </form>
            </div>

            <div class="panel">
              <h3>Activity Timeline</h3>
              <ul class="timeline">
                @for (h of t.history; track h.id) {
                  <li>
                    <div class="tl-dot"></div>
                    <div class="tl-body">
                      <div class="tl-title">{{ h.description }}</div>
                      <div class="muted">{{ h.performedByName }} · {{ h.createdAt | date:'short' }}</div>
                    </div>
                  </li>
                }
              </ul>
            </div>
          </div>

          <div class="side-col">
            <div class="panel">
              <h3>Details</h3>
              <div class="row"><span>Priority</span><app-priority-badge [priority]="t.priority" /></div>
              <div class="row"><span>Status</span><app-status-badge [status]="t.status" /></div>
              <div class="row"><span>Category</span>{{ t.category }}</div>
              <div class="row"><span>Requester</span>{{ t.requesterName }}</div>
              <div class="row"><span>Assignee</span>{{ t.assignedToName || 'Unassigned' }}</div>
              <div class="row"><span>Created</span>{{ t.createdAt | date:'medium' }}</div>
              <div class="row"><span>Updated</span>{{ t.updatedAt | date:'medium' }}</div>
              @if (t.resolvedAt) { <div class="row"><span>Resolved</span>{{ t.resolvedAt | date:'medium' }}</div> }
            </div>

            <div class="panel">
              <h3>SLA</h3>
              <div class="row"><span>Response Deadline</span>{{ t.slaResponseDeadline | date:'short' }}</div>
              <div class="row"><span>Resolution Deadline</span>{{ t.slaResolutionDeadline | date:'short' }}</div>
              <div class="row"><span>State</span><app-sla-state-badge [state]="slaState()" /></div>
              <div class="row"><span>Remaining</span>{{ remaining() }}</div>
            </div>

            @if (canManage()) {
              <div class="panel">
                <h3>Actions</h3>
                <label>Assign to</label>
                <select [value]="t.assignedTo || ''" (change)="onAssign($event)">
                  <option value="">-- Select agent --</option>
                  @for (a of agents; track a.id) { <option [value]="a.id">{{ a.name }}</option> }
                </select>
                <label>Change Priority</label>
                <select [value]="t.priority" (change)="onPriority($event)">
                  @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
                </select>
                <label>Change Status</label>
                <select [value]="t.status" (change)="onStatus($event)">
                  @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
                </select>
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="empty">Ticket not found.</div>
    }
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:4px 0 16px; font-size:20px; }
    .back { color:#2563EB; text-decoration:none; font-size:13px; }
    .header-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
    .grid { display:grid; grid-template-columns:2fr 1fr; gap:16px; }
    @media (max-width:900px) { .grid { grid-template-columns:1fr; } }
    .panel { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; margin-bottom:16px; }
    .panel h3 { margin:0 0 12px; font-size:15px; color:#0F172A; }
    .desc { color:#334155; white-space:pre-wrap; }
    .comment { border-bottom:1px solid #F1F5F9; padding:10px 0; }
    .comment-head { font-size:13px; }
    .muted { color:#64748B; font-size:12px; }
    .comment-body { margin-top:4px; color:#334155; white-space:pre-wrap; }
    .comment-form textarea { width:100%; padding:8px; border:1px solid #E2E8F0; border-radius:8px; box-sizing:border-box; }
    .comment-form button { margin-top:8px; background:#2563EB; color:#fff; border:none; padding:8px 14px; border-radius:8px; cursor:pointer; }
    .timeline { list-style:none; padding:0; margin:0; }
    .timeline li { display:flex; gap:10px; padding:8px 0; border-bottom:1px solid #F1F5F9; }
    .tl-dot { width:10px; height:10px; border-radius:50%; background:#2563EB; margin-top:6px; flex-shrink:0; }
    .tl-title { font-size:13px; color:#334155; }
    .row { display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid #F1F5F9; font-size:13px; }
    .row span:first-child { color:#64748B; }
    label { display:block; font-size:12px; color:#64748B; margin:10px 0 4px; }
    select { width:100%; padding:8px; border:1px solid #E2E8F0; border-radius:8px; }
    .empty { color:#94A3B8; padding:20px; text-align:center; }
  `],
})
export class TicketDetailsComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tickets = inject(TicketService);
  private users = inject(UserService);
  private auth = inject(AuthService);
  private sla = inject(SlaService);
  private fb = inject(FormBuilder);

  ticketId = this.route.snapshot.paramMap.get('id') || '';
  ticket = computed(() => this.tickets.getTicket(this.ticketId));
  agents = this.users.agents();
  statuses = TICKET_STATUSES;
  priorities = TICKET_PRIORITIES;

  commentForm = this.fb.group({ content: ['', [Validators.required, Validators.minLength(1)]] });

  slaState = computed(() => (this.ticket() ? this.sla.evaluate(this.ticket()!).state : ''));
  remaining = computed(() => {
    const t = this.ticket();
    if (!t) return '';
    const ms = new Date(t.slaResolutionDeadline).getTime() - Date.now();
    if (ms <= 0) return 'Breached';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  });

  canManage(): boolean {
    const u = this.auth.currentUser();
    return !!u && (u.role === 'SUPER_ADMIN' || u.role === 'IT_ADMIN' || u.role === 'SUPPORT_AGENT');
  }

  addComment(): void {
    if (this.commentForm.invalid) return;
    this.tickets.addComment(this.ticketId, this.commentForm.value.content!);
    this.commentForm.reset();
  }

  onAssign(e: Event): void {
    const val = (e.target as HTMLSelectElement).value;
    if (val) this.tickets.assignTicket(this.ticketId, val);
  }

  onPriority(e: Event): void {
    const val = (e.target as HTMLSelectElement).value as TicketPriority;
    this.tickets.changePriority(this.ticketId, val);
  }

  onStatus(e: Event): void {
    const val = (e.target as HTMLSelectElement).value as TicketStatus;
    this.tickets.changeStatus(this.ticketId, val);
  }
}
