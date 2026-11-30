export interface SlaPolicy {
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  responseMinutes: number;
  resolutionMinutes: number;
  businessHoursOnly: boolean;
  description: string;
}

export interface SlaStatus {
  ticketId: string;
  responseDeadline: string;
  resolutionDeadline: string;
  responseBreached: boolean;
  resolutionBreached: boolean;
  state: 'On Track' | 'At Risk' | 'Breached' | 'Resolved';
  remainingResponseMs: number;
  remainingResolutionMs: number;
}