import { SlaPolicy } from './models';

export const STORAGE_KEYS = {
  USERS: 'users',
  TICKETS: 'tickets',
  NOTIFICATIONS: 'notifications',
  SLA_POLICIES: 'slaPolicies',
  KNOWLEDGE: 'knowledge',
  SESSION: 'session',
  SEEDED: 'seeded',
} as const;

export const TICKET_CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Email',
  'Account Access',
  'Security',
  'Other',
] as const;

export const TICKET_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'] as const;
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved'] as const;

export const DEFAULT_SLA_POLICIES: SlaPolicy[] = [
  { priority: 'Critical', responseMinutes: 15, resolutionMinutes: 240, businessHoursOnly: false, description: 'Critical: 15 min response, 4 hr resolution (calendar time)' },
  { priority: 'High', responseMinutes: 30, resolutionMinutes: 480, businessHoursOnly: false, description: 'High: 30 min response, 8 hr resolution (calendar time)' },
  { priority: 'Medium', responseMinutes: 240, resolutionMinutes: 2880, businessHoursOnly: true, description: 'Medium: 4 business hours response, 2 business days resolution (approximated as calendar hours for prototype)' },
  { priority: 'Low', responseMinutes: 1440, resolutionMinutes: 7200, businessHoursOnly: true, description: 'Low: 1 business day response, 5 business days resolution (approximated as calendar hours for prototype)' },
];

export const DEPARTMENTS = [
  'IT',
  'HR',
  'Finance',
  'Operations',
  'Sales',
  'Engineering',
  'Marketing',
] as const;

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  IT_ADMIN: 'IT Admin',
  SUPPORT_AGENT: 'Support Agent',
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
};

export const ROLE_NAV: Record<string, string[]> = {
  SUPER_ADMIN: ['dashboard', 'tickets', 'create-ticket', 'employees', 'sla', 'reports', 'knowledge', 'notifications'],
  IT_ADMIN: ['dashboard', 'tickets', 'create-ticket', 'employees', 'sla', 'reports', 'knowledge', 'notifications'],
  SUPPORT_AGENT: ['dashboard', 'tickets', 'create-ticket', 'knowledge', 'notifications'],
  EMPLOYEE: ['dashboard', 'tickets', 'create-ticket', 'knowledge', 'notifications'],
  MANAGER: ['dashboard', 'tickets', 'create-ticket', 'reports', 'knowledge', 'notifications'],
};