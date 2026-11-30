import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="cssClass">{{ status }}</span>`,
  styles: [`
    .badge { display:inline-block; padding:2px 10px; border-radius:999px; font-size:12px; font-weight:600; }
    .open { background:#DBEAFE; color:#1D4ED8; }
    .inprogress { background:#FEF3C7; color:#B45309; }
    .resolved { background:#DCFCE7; color:#15803D; }
  `],
})
export class StatusBadgeComponent {
  @Input() status: string = '';
  get cssClass(): string {
    const s = this.status.toLowerCase();
    if (s === 'open') return 'open';
    if (s === 'in progress') return 'inprogress';
    if (s === 'resolved') return 'resolved';
    return '';
  }
}