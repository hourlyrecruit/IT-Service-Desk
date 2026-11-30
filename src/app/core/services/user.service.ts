import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { User } from '../models';
import { STORAGE_KEYS } from '../constants';

@Injectable({ providedIn: 'root' })
export class UserService {
  private users = signal<User[]>([]);
  readonly all = this.users.asReadonly();

  constructor(private storage: StorageService, private auth: AuthService) {
    this.load();
  }

  private load(): void {
    this.users.set(this.auth.getUsers());
  }

  refresh(): void {
    this.users.set(this.auth.getUsers());
  }

  getById(id: string): User | undefined {
    return this.users().find((u) => u.id === id);
  }

  save(user: User): void {
    const list = this.auth.getUsers();
    const idx = list.findIndex((u) => u.id === user.id);
    if (idx >= 0) list[idx] = { ...user, updatedAt: new Date().toISOString() };
    else list.push(user);
    this.auth.saveUsers(list);
    this.refresh();
  }

  create(data: Partial<User>): User {
    const now = new Date().toISOString();
    const user: User = {
      id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: data.name || '',
      email: data.email || '',
      password: data.password || 'password123',
      department: data.department || 'IT',
      role: (data.role as any) || 'EMPLOYEE',
      active: data.active ?? true,
      createdAt: now,
      updatedAt: now,
    };
    const list = this.auth.getUsers();
    list.push(user);
    this.auth.saveUsers(list);
    this.refresh();
    return user;
  }

  update(id: string, patch: Partial<User>): void {
    const list = this.auth.getUsers();
    const idx = list.findIndex((u) => u.id === id);
    if (idx < 0) return;
    list[idx] = { ...list[idx], ...patch, updatedAt: new Date().toISOString() };
    this.auth.saveUsers(list);
    this.refresh();
  }

  toggleActive(id: string): void {
    const list = this.auth.getUsers();
    const idx = list.findIndex((u) => u.id === id);
    if (idx < 0) return;
    list[idx].active = !list[idx].active;
    list[idx].updatedAt = new Date().toISOString();
    this.auth.saveUsers(list);
    this.refresh();
  }

  agents(): User[] {
    return this.users().filter((u) => u.role === 'SUPPORT_AGENT' && u.active);
  }
}