import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sla-state-badge',
  standalone: true,
  template: `<span class="badge" [class]="cssClass">{{ state }}</span>`,
  styles: [`
    .badge { display:inline-block; padding:2px 10px; border-radius:999px; font-size:12px; font-weight:600; }
    .ontrack { background:#DCFCE7; color:#15803D; }
    .atrisk { background:#FEF3C7; color:#B45309; }
    .breached { background:#FEE2E2; color:#B91C1C; }
    .resolved { background:#E0E7FF; color:#3730A3; }
  `],
})
export class SlaStateBadgeComponent {
  @Input() state: string = '';
  get cssClass(): string {
    const s = this.state.toLowerCase().replace(/\s/g, '');
    if (s === 'ontrack') return 'ontrack';
    if (s === 'atrisk') return 'atrisk';
    if (s === 'breached') return 'breached';
    if (s === 'resolved') return 'resolved';
    return '';
  }
}