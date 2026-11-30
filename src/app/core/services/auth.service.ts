import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { User, AuthSession } from '../models';
import { STORAGE_KEYS } from '../constants';
import { MOCK_USERS } from '../../mock-data/users.mock';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSignal = signal<User | null>(null);
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);

  constructor(private storage: StorageService, private router: Router) {
    this.seedUsers();
    this.restoreSession();
  }

  private seedUsers(): void {
    const existing = this.storage.get<User[]>(STORAGE_KEYS.USERS);
    if (!existing || existing.length === 0) {
      this.storage.set(STORAGE_KEYS.USERS, MOCK_USERS);
    }
  }

  private restoreSession(): void {
    const session = this.storage.get<AuthSession>(STORAGE_KEYS.SESSION);
    if (session) {
      const users = this.storage.get<User[]>(STORAGE_KEYS.USERS) || [];
      const user = users.find((u) => u.id === session.userId);
      if (user && user.active) {
        this.currentUserSignal.set(user);
      } else {
        this.storage.remove(STORAGE_KEYS.SESSION);
      }
    }
  }

  login(email: string, password: string): { success: boolean; message: string } {
    const users = this.storage.get<User[]>(STORAGE_KEYS.USERS) || [];
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { success: false, message: 'User not found.' };
    if (!user.active) return { success: false, message: 'Account is deactivated.' };
    if (user.password !== password) return { success: false, message: 'Invalid password.' };
    const session: AuthSession = { userId: user.id, token: 'mock-token-' + user.id, loggedInAt: new Date().toISOString() };
    this.storage.set(STORAGE_KEYS.SESSION, session);
    this.currentUserSignal.set(user);
    return { success: true, message: 'Login successful.' };
  }

  register(data: { name: string; email: string; department: string; password: string }): { success: boolean; message: string } {
    const users = this.storage.get<User[]>(STORAGE_KEYS.USERS) || [];
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, message: 'Email already registered.' };
    }
    const now = new Date().toISOString();
    const user: User = {
      id: 'u' + (users.length + 1) + '-' + Date.now(),
      name: data.name,
      email: data.email,
      password: data.password,
      department: data.department,
      role: 'EMPLOYEE',
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    users.push(user);
    this.storage.set(STORAGE_KEYS.USERS, users);
    return { success: true, message: 'Registration successful. Please login.' };
  }

  logout(): void {
    this.storage.remove(STORAGE_KEYS.SESSION);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  getUsers(): User[] {
    return this.storage.get<User[]>(STORAGE_KEYS.USERS) || [];
  }

  saveUsers(users: User[]): void {
    this.storage.set(STORAGE_KEYS.USERS, users);
    const current = this.currentUserSignal();
    if (current) {
      const updated = users.find((u) => u.id === current.id);
      if (updated) this.currentUserSignal.set(updated);
    }
  }

  hasRole(roles: string[]): boolean {
    const u = this.currentUserSignal();
    return !!u && roles.includes(u.role);
  }
}