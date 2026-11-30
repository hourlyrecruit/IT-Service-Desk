import { Component, inject, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models';
import { DEPARTMENTS, ROLE_LABELS } from '../../../core/constants';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="header-row">
        <h1>Employees</h1>
        <a routerLink="/employees/add" class="btn">+ Add Employee</a>
      </div>
      <div class="filters">
        <input placeholder="Search..." [formControl]="searchCtrl" />
        <select [formControl]="roleCtrl"><option value="">All Roles</option>@for (r of roles; track r) { <option [value]="r">{{ r }}</option> }</select>
        <select [formControl]="deptCtrl"><option value="">All Departments</option>@for (d of departments; track d) { <option [value]="d">{{ d }}</option> }</select>
        <select [formControl]="activeCtrl"><option value="">All</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <button class="secondary" (click)="clear()">Clear</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            @for (u of paged(); track u.id) {
              <tr>
                <td><a [routerLink]="['/employees', u.id]">{{ u.name }}</a></td>
                <td>{{ u.email }}</td>
                <td>{{ u.department }}</td>
                <td>{{ roleLabel(u.role) }}</td>
                <td><span class="badge" [class.active]="u.active" [class.inactive]="!u.active">{{ u.active ? 'Active' : 'Inactive' }}</span></td>
                <td class="actions">
                  <a [routerLink]="['/employees', u.id, 'edit']" class="link">Edit</a>
                  <button (click)="toggle(u.id)">{{ u.active ? 'Deactivate' : 'Activate' }}</button>
                </td>
              </tr>
            }
            @if (paged().length === 0) { <tr><td colspan="6" class="empty">No employees</td></tr> }
          </tbody>
        </table>
      </div>
      <div class="pagination">
        <button (click)="prev()" [disabled]="page()===1">Prev</button>
        <span>Page {{ page() }} of {{ totalPages() }}</span>
        <button (click)="next()" [disabled]="page()===totalPages()">Next</button>
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0; }
    .header-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
    .btn { background:#2563EB; color:#fff; padding:8px 14px; border-radius:8px; text-decoration:none; font-size:14px; font-weight:600; }
    .filters { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
    .filters input, .filters select { padding:8px; border:1px solid #E2E8F0; border-radius:8px; font-size:13px; }
    .secondary { background:#E2E8F0; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; }
    .table-wrap { background:#fff; border:1px solid #E2E8F0; border-radius:10px; overflow:auto; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:8px 10px; border-bottom:1px solid #E2E8F0; }
    th { background:#F1F5F9; color:#334155; font-weight:600; }
    a { color:#2563EB; text-decoration:none; }
    .badge { padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; }
    .badge.active { background:#DCFCE7; color:#15803D; }
    .badge.inactive { background:#FEE2E2; color:#B91C1C; }
    .actions { display:flex; gap:8px; }
    .actions button { padding:4px 8px; border:1px solid #E2E8F0; background:#fff; border-radius:6px; cursor:pointer; font-size:12px; }
    .link { font-size:12px; }
    .empty { text-align:center; color:#94A3B8; padding:20px; }
    .pagination { display:flex; align-items:center; gap:12px; margin-top:12px; }
    .pagination button { padding:6px 12px; border:1px solid #E2E8F0; background:#fff; border-radius:6px; cursor:pointer; }
    .pagination button:disabled { opacity:.5; cursor:not-allowed; }
  `],
})
export class EmployeeListComponent {
  private users = inject(UserService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  searchCtrl = this.fb.control('');
  roleCtrl = this.fb.control('');
  deptCtrl = this.fb.control('');
  activeCtrl = this.fb.control('');

  roles = ['SUPER_ADMIN', 'IT_ADMIN', 'SUPPORT_AGENT', 'EMPLOYEE', 'MANAGER'];
  departments = DEPARTMENTS;

  page = signal(1);
  pageSize = 10;
  refreshTick = signal(0);

  constructor() {
    [this.searchCtrl, this.roleCtrl, this.deptCtrl, this.activeCtrl].forEach((c) => {
      c.valueChanges.subscribe(() => { this.refreshTick.update((v) => v + 1); this.page.set(1); });
    });
  }

  filtered = computed(() => {
    this.refreshTick();
    let list = [...this.users.all()];
    const search = (this.searchCtrl.value || '').toLowerCase();
    const role = this.roleCtrl.value;
    const dept = this.deptCtrl.value;
    const active = this.activeCtrl.value;
    if (search) list = list.filter((u) => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search));
    if (role) list = list.filter((u) => u.role === role);
    if (dept) list = list.filter((u) => u.department === dept);
    if (active === 'active') list = list.filter((u) => u.active);
    if (active === 'inactive') list = list.filter((u) => !u.active);
    return list;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  paged = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  roleLabel(r: string): string { return (r as any); }

  toggle(id: string): void { this.users.toggleActive(id); this.refreshTick.update((v) => v + 1); }

  clear(): void { this.searchCtrl.setValue(''); this.roleCtrl.setValue(''); this.deptCtrl.setValue(''); this.activeCtrl.setValue(''); }

  prev(): void { if (this.page() > 1) this.page.update((p) => p - 1); }
  next(): void { if (this.page() < this.totalPages()) this.page.update((p) => p + 1); }
}
