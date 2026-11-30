import { User } from '../core/models';

const now = '2026-11-01T09:00:00.000Z';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Super Admin', email: 'superadmin@itsd.com', password: 'password123', department: 'IT', role: 'SUPER_ADMIN', active: true, createdAt: now, updatedAt: now },
  { id: 'u2', name: 'IT Admin', email: 'itadmin@itsd.com', password: 'password123', department: 'IT', role: 'IT_ADMIN', active: true, createdAt: now, updatedAt: now },
  { id: 'u3', name: 'Support Agent Alice', email: 'alice@itsd.com', password: 'password123', department: 'IT', role: 'SUPPORT_AGENT', active: true, createdAt: now, updatedAt: now },
  { id: 'u4', name: 'Support Agent Bob', email: 'bob@itsd.com', password: 'password123', department: 'IT', role: 'SUPPORT_AGENT', active: true, createdAt: now, updatedAt: now },
  { id: 'u5', name: 'Support Agent Carol', email: 'carol@itsd.com', password: 'password123', department: 'IT', role: 'SUPPORT_AGENT', active: false, createdAt: now, updatedAt: now },
  { id: 'u6', name: 'Employee John', email: 'john@itsd.com', password: 'password123', department: 'Finance', role: 'EMPLOYEE', active: true, createdAt: now, updatedAt: now },
  { id: 'u7', name: 'Employee Jane', email: 'jane@itsd.com', password: 'password123', department: 'HR', role: 'EMPLOYEE', active: true, createdAt: now, updatedAt: now },
  { id: 'u8', name: 'Manager Mike', email: 'mike@itsd.com', password: 'password123', department: 'Operations', role: 'MANAGER', active: true, createdAt: now, updatedAt: now },
];