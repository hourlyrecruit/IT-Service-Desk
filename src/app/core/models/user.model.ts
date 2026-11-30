export type UserRole = 'SUPER_ADMIN' | 'IT_ADMIN' | 'SUPPORT_AGENT' | 'EMPLOYEE' | 'MANAGER';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // mock only - demo, never production
  department: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  userId: string;
  token: string;
  loggedInAt: string;
}