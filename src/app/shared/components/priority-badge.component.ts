import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  template: `<span class="badge" [class]="cssClass">{{ priority }}</span>`,
  styles: [`
    .badge { display:inline-block; padding:2px 10px; border-radius:999px; font-size:12px; font-weight:600; }
    .critical { background:#FEE2E2; color:#B91C1C; }
    .high { background:#FFEDD5; color:#C2410C; }
    .medium { background:#FEF9C3; color:#A16207; }
    .low { background:#E0F2FE; color:#0369A1; }
  `],
})
export class PriorityBadgeComponent {
  @Input() priority: string = '';
  get cssClass(): string {
    return this.priority.toLowerCase();
  }
}