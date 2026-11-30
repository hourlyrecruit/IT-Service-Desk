import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketService } from '../../../core/services/ticket.service';
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '../../../core/constants';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>Create Ticket</h1>
      <div class="card">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Title</label>
          <input formControlName="title" placeholder="Brief summary of the issue" />
          @if (touched('title')) { <div class="err">Title required.</div> }
          <label>Description</label>
          <textarea formControlName="description" rows="5" placeholder="Detailed description"></textarea>
          @if (touched('description')) { <div class="err">Description required.</div> }
          <label>Category</label>
          <select formControlName="category">
            @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
          </select>
          <label>Priority</label>
          <select formControlName="priority">
            @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
          </select>
          @if (error()) { <div class="err banner">{{ error() }}</div> }
          @if (success()) { <div class="ok banner">{{ success() }}</div> }
          <div class="actions">
            <button type="button" class="secondary" (click)="cancel()">Cancel</button>
            <button type="submit" [disabled]="form.invalid || loading()">Create Ticket</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0 0 16px; }
    .card { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:20px; max-width:720px; }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin:12px 0 4px; }
    input, select, textarea { width:100%; padding:10px; border:1px solid #E2E8F0; border-radius:8px; font-size:14px; box-sizing:border-box; font-family:inherit; }
    textarea { resize:vertical; }
    .err { color:#DC2626; font-size:12px; margin-top:4px; }
    .ok { color:#16A34A; font-size:12px; margin-top:4px; }
    .banner { padding:8px; border-radius:6px; margin-top:8px; }
    .err.banner { background:#FEE2E2; }
    .ok.banner { background:#DCFCE7; }
    .actions { display:flex; gap:8px; justify-content:flex-end; margin-top:20px; }
    .actions button { padding:10px 20px; border-radius:8px; font-weight:600; cursor:pointer; border:none; }
    .actions button[type="submit"] { background:#2563EB; color:#fff; }
    .actions button[type="submit"]:disabled { opacity:.6; cursor:not-allowed; }
    .secondary { background:#E2E8F0; color:#0F172A; }
  `],
})
export class CreateTicketComponent {
  private fb = inject(FormBuilder);
  private tickets = inject(TicketService);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');
  success = signal('');
  categories = TICKET_CATEGORIES;
  priorities = TICKET_PRIORITIES;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    category: ['Software', [Validators.required]],
    priority: ['Medium', [Validators.required]],
  });

  touched(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.touched && c.invalid;
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    try {
      const v = this.form.value;
      const t = this.tickets.createTicket({
        title: v.title!,
        description: v.description!,
        category: v.category as any,
        priority: v.priority as any,
      });
      this.success.set(`Ticket ${t.ticketNumber} created.`);
      this.error.set('');
      setTimeout(() => this.router.navigate(['/tickets', t.id]), 800);
    } catch (e: any) {
      this.error.set(e?.message || 'Failed to create ticket.');
    } finally {
      this.loading.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/tickets']); }
}