import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { KnowledgeService } from '../../../core/services/knowledge.service';

@Component({
  selector: 'app-knowledge-details',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    @if (article(); as a) {
    
      <div class="page">
        <a routerLink="/knowledge" class="back">← Back</a>
        <h1>{{ a.title }}</h1>
        <div class="meta">{{ a.category }} · by {{ a.author }} · {{ a.updatedAt | date:'mediumDate' }}</div>
        <div class="panel">
          <p class="content">{{ a.content }}</p>
        </div>
        <div class="panel">
          <h3>Related Articles</h3>
          <ul>
            @for (r of related(); track r.id) {
              <li><a [routerLink]="['/knowledge', r.id]">{{ r.title }}</a> — {{ r.category }}</li>
            }
            @if (related().length === 0) { <li class="empty">No related articles.</li> }
          </ul>
        </div>
      </div>
    } @else {
      <div class="empty">Article not found.</div>
    }
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:4px 0 6px; }
    .back { color:#2563EB; text-decoration:none; font-size:13px; }
    .meta { color:#64748B; font-size:12px; margin-bottom:16px; }
    .panel { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; margin-bottom:16px; }
    .panel h3 { margin:0 0 12px; font-size:15px; color:#0F172A; }
    .content { white-space:pre-wrap; color:#334155; }
    ul { list-style:none; padding:0; margin:0; }
    li { padding:6px 0; border-bottom:1px solid #F1F5F9; font-size:13px; }
    a { color:#2563EB; text-decoration:none; }
    .empty { color:#94A3B8; }
  `],
})
export class KnowledgeDetailsComponent {
  private route = inject(ActivatedRoute);
  private kb = inject(KnowledgeService);
  id = this.route.snapshot.paramMap.get('id') || '';
  article = computed(() => this.kb.getById(this.id));
  related = computed(() => {
    const a = this.article();
    return a ? this.kb.related(a) : [];
  });
}
