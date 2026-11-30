import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { KnowledgeArticle } from '../models';
import { STORAGE_KEYS } from '../constants';
import { MOCK_KNOWLEDGE } from '../../mock-data/knowledge.mock';

@Injectable({ providedIn: 'root' })
export class KnowledgeService {
  private items = signal<KnowledgeArticle[]>([]);
  readonly articles = this.items.asReadonly();

  constructor(private storage: StorageService) {
    this.seed();
  }

  private seed(): void {
    const stored = this.storage.get<KnowledgeArticle[]>(STORAGE_KEYS.KNOWLEDGE);
    if (!stored || stored.length === 0) {
      this.storage.set(STORAGE_KEYS.KNOWLEDGE, MOCK_KNOWLEDGE);
      this.items.set(MOCK_KNOWLEDGE);
    } else {
      this.items.set(stored);
    }
  }

  private persist(): void {
    this.storage.set(STORAGE_KEYS.KNOWLEDGE, this.items());
  }

  search(keyword: string, category?: string): KnowledgeArticle[] {
    const kw = keyword.toLowerCase().trim();
    return this.items().filter((a) => {
      const matchCat = !category || category === 'All' || a.category === category;
      const matchKw = !kw || a.title.toLowerCase().includes(kw) || a.summary.toLowerCase().includes(kw) || a.content.toLowerCase().includes(kw) || a.tags.some((t) => t.toLowerCase().includes(kw));
      return matchCat && matchKw;
    });
  }

  getById(id: string): KnowledgeArticle | undefined {
    return this.items().find((a) => a.id === id);
  }

  related(article: KnowledgeArticle, limit = 3): KnowledgeArticle[] {
    return this.items()
      .filter((a) => a.id !== article.id && (a.category === article.category || a.tags.some((t) => article.tags.includes(t))))
      .slice(0, limit);
  }

  create(article: Partial<KnowledgeArticle>): KnowledgeArticle {
    const now = new Date().toISOString();
    const a: KnowledgeArticle = {
      id: 'k-' + Date.now(),
      title: article.title || '',
      category: article.category || 'Software',
      summary: article.summary || '',
      content: article.content || '',
      tags: article.tags || [],
      createdAt: now,
      updatedAt: now,
      author: article.author || 'IT Admin',
    };
    this.items.update((list) => [a, ...list]);
    this.persist();
    return a;
  }
}