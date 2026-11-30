import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { AppNotification, NotificationType } from '../models';
import { STORAGE_KEYS } from '../constants';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private items = signal<AppNotification[]>([]);
  readonly notifications = this.items.asReadonly();
  readonly unreadCount = computed(() => this.items().filter((n) => !n.read).length);

  constructor(private storage: StorageService) {
    this.load();
  }

  private load(): void {
    const stored = this.storage.get<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS);
    this.items.set(stored || []);
  }

  private persist(): void {
    this.storage.set(STORAGE_KEYS.NOTIFICATIONS, this.items());
  }

  create(userId: string, type: NotificationType, title: string, message: string, ticketId: string | null, ticketNumber: string | null): AppNotification {
    const n: AppNotification = {
      id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      userId,
      type,
      title,
      message,
      ticketId,
      ticketNumber,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.items.update((list) => [n, ...list]);
    this.persist();
    return n;
  }

  markRead(id: string): void {
    this.items.update((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    this.persist();
  }

  markAllRead(userId?: string): void {
    this.items.update((list) => list.map((n) => (userId && n.userId !== userId ? n : { ...n, read: true })));
    this.persist();
  }

  forUser(userId: string): AppNotification[] {
    return this.items().filter((n) => n.userId === userId);
  }

  // Dedup helper: check if a notification of same type/ticket/user exists recently
  exists(userId: string, type: NotificationType, ticketId: string | null): boolean {
    return this.items().some((n) => n.userId === userId && n.type === type && n.ticketId === ticketId);
  }
}