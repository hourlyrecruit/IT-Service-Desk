import { Injectable } from '@angular/core';

const STORAGE_VERSION = 'v1';
const PREFIX = 'itsd';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private key(name: string): string {
    return `${PREFIX}:${STORAGE_VERSION}:${name}`;
  }

  get<T>(name: string): T | null {
    try {
      const raw = localStorage.getItem(this.key(name));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(name: string, value: T): void {
    try {
      localStorage.setItem(this.key(name), JSON.stringify(value));
    } catch {
      // ignore quota errors in demo
    }
  }

  remove(name: string): void {
    localStorage.removeItem(this.key(name));
  }

  clearAll(): void {
    const prefix = `${PREFIX}:${STORAGE_VERSION}:`;
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  }
}