import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { SlaPolicy, SlaStatus } from '../models';
import { STORAGE_KEYS, DEFAULT_SLA_POLICIES } from '../constants';

@Injectable({ providedIn: 'root' })
export class SlaService {
  constructor(private storage: StorageService) {
    this.seed();
  }

  private seed(): void {
    const existing = this.storage.get<SlaPolicy[]>(STORAGE_KEYS.SLA_POLICIES);
    if (!existing || existing.length === 0) {
      this.storage.set(STORAGE_KEYS.SLA_POLICIES, DEFAULT_SLA_POLICIES);
    }
  }

  getPolicies(): SlaPolicy[] {
    return this.storage.get<SlaPolicy[]>(STORAGE_KEYS.SLA_POLICIES) || DEFAULT_SLA_POLICIES;
  }

  getPolicy(priority: string): SlaPolicy {
    const p = this.getPolicies().find((x) => x.priority === priority);
    return p || DEFAULT_SLA_POLICIES.find((x) => x.priority === 'Medium')!;
  }

  savePolicies(policies: SlaPolicy[]): void {
    this.storage.set(STORAGE_KEYS.SLA_POLICIES, policies);
  }

  computeDeadlines(priority: string, createdAt: string): { response: string; resolution: string } {
    const policy = this.getPolicy(priority);
    const created = new Date(createdAt).getTime();
    // Prototype uses calendar time (minutes) for all priorities.
    const response = new Date(created + policy.responseMinutes * 60 * 1000).toISOString();
    const resolution = new Date(created + policy.resolutionMinutes * 60 * 1000).toISOString();
    return { response, resolution };
  }

  evaluate(ticket: { priority: string; status: string; slaResponseDeadline: string; slaResolutionDeadline: string; resolvedAt: string | null }): SlaStatus {
    const now = Date.now();
    const responseDeadline = new Date(ticket.slaResponseDeadline).getTime();
    const resolutionDeadline = new Date(ticket.slaResolutionDeadline).getTime();
    const responseBreached = ticket.status !== 'Resolved' && now > responseDeadline;
    const resolutionBreached = ticket.status !== 'Resolved' && now > resolutionDeadline;
    let state: SlaStatus['state'] = 'On Track';
    if (ticket.status === 'Resolved') {
      state = 'Resolved';
    } else if (resolutionBreached) {
      state = 'Breached';
    } else {
      // At risk if within 20% of resolution deadline remaining or response breached
      const remaining = resolutionDeadline - now;
      const total = resolutionDeadline - (now - (now - responseDeadline)); // not precise; use ratio
      const riskThreshold = 0.2;
      if (responseBreached) state = 'At Risk';
      else if (remaining <= (resolutionDeadline - responseDeadline) * riskThreshold) state = 'At Risk';
    }
    return {
      ticketId: (ticket as any).id,
      responseDeadline: ticket.slaResponseDeadline,
      resolutionDeadline: ticket.slaResolutionDeadline,
      responseBreached,
      resolutionBreached,
      state,
      remainingResponseMs: responseDeadline - now,
      remainingResolutionMs: resolutionDeadline - now,
    };
  }
}