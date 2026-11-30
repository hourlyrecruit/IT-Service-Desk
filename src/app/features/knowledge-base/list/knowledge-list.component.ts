import { Component, inject, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { KnowledgeService } from '../../../core/services/knowledge.service';
import { KNOWLEDGE_CATEGORIES } from '../../../core/models';

@Component({
  selector: 'app-knowledge-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>Knowledge Base</h1>
      <div class="filters">
        <input placeholder="Search articles..." [formControl]="searchCtrl" />
        <select [formControl]="catCtrl">
          <option value="All">All Categories</option>
          @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
      </div>
      <div class="grid">
        @for (a of filtered(); track a.id) {
          <div class="card">
            <h3><a [routerLink]="['/knowledge', a.id]">{{ a.title }}</a></h3>
            <div class="cat">{{ a.category }}</div>
            <p>{{ a.summary }}</p>
            <div class="tags">@for (t of a.tags; track t) { <span class="tag">{{ t }}</span> }</div>
          </div>
        }
        @if (filtered().length === 0) { <div class="empty">No articles found.</div> }
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0 0 16px; }
    .filters { display:flex; gap:8px; margin-bottom:16px; }
    .filters input, .filters select { padding:8px; border:1px solid #E2E8F0; border-radius:8px; font-size:13px; }
    .filters input { min-width:220px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; }
    .card { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:16px; }
    .card h3 { margin:0 0 6px; font-size:15px; }
    .card h3 a { color:#0F172A; text-decoration:none; }
    .card h3 a:hover { color:#2563EB; }
    .cat { font-size:12px; color:#2563EB; font-weight:600; margin-bottom:6px; }
    .card p { color:#64748B; font-size:13px; margin:0 0 8px; }
    .tags { display:flex; gap:4px; flex-wrap:wrap; }
    .tag { background:#F1F5F9; color:#475569; padding:2px 8px; border-radius:999px; font-size:11px; }
    .empty { color:#94A3B8; padding:20px; }
  `],
})
export class KnowledgeListComponent {
  private kb = inject(KnowledgeService);
  private fb = inject(FormBuilder);
  searchCtrl = this.fb.control('');
  catCtrl = this.fb.control('All');
  refreshTick = signal(0);
  constructor() {
    [this.searchCtrl, this.catCtrl].forEach((c) => c.valueChanges.subscribe(() => this.refreshTick.update((v) => v + 1)));
  }
  categories = KNOWLEDGE_CATEGORIES;

  filtered = computed(() => {
    this.refreshTick();
    return this.kb.search(this.searchCtrl.value || '', this.catCtrl.value || 'All');
  });
}
