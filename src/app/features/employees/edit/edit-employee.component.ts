import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { DEPARTMENTS } from '../../../core/constants';

@Component({
  selector: 'app-edit-employee',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>Edit Employee</h1>
      <div class="card">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Name</label><input formControlName="name" />
          <label>Email</label><input type="email" formControlName="email" />
          <label>Department</label>
          <select formControlName="department">@for (d of departments; track d) { <option [value]="d">{{ d }}</option> }</select>
          <label>Role</label>
          <select formControlName="role">@for (r of roles; track r) { <option [value]="r">{{ r }}</option> }</select>
          <label><input type="checkbox" formControlName="active" /> Active</label>
          @if (error()) { <div class="err banner">{{ error() }}</div> }
          <div class="actions">
            <button type="button" class="secondary" (click)="cancel()">Cancel</button>
            <button type="submit" [disabled]="form.invalid">Save</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page h1 { color:#0F172A; margin:0 0 16px; }
    .card { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:20px; max-width:600px; }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin:12px 0 4px; }
    input, select { width:100%; padding:10px; border:1px solid #E2E8F0; border-radius:8px; font-size:14px; box-sizing:border-box; }
    .err { color:#DC2626; font-size:12px; margin-top:4px; }
    .banner { background:#FEE2E2; padding:8px; border-radius:6px; margin-top:8px; }
    .actions { display:flex; gap:8px; justify-content:flex-end; margin-top:20px; }
    .actions button { padding:10px 20px; border-radius:8px; font-weight:600; cursor:pointer; border:none; }
    .actions button[type="submit"] { background:#2563EB; color:#fff; }
    .actions button[type="submit"]:disabled { opacity:.6; cursor:not-allowed; }
    .secondary { background:#E2E8F0; color:#0F172A; }
  `],
})
export class EditEmployeeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private users = inject(UserService);
  private fb = inject(FormBuilder);
  error = signal('');
  departments = DEPARTMENTS;
  roles = ['SUPER_ADMIN', 'IT_ADMIN', 'SUPPORT_AGENT', 'EMPLOYEE', 'MANAGER'];
  id = '';

  form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    department: ['IT', [Validators.required]],
    role: ['EMPLOYEE', [Validators.required]],
    active: [true],
  });

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    const u = this.users.getById(this.id);
    if (u) {
      this.form.patchValue({ name: u.name, email: u.email, department: u.department, role: u.role, active: u.active });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.value;
    this.users.update(this.id, {
      name: v.name!,
      email: v.email!,
      department: v.department!,
      role: v.role as any,
      active: v.active!,
    });
    this.router.navigate(['/employees', this.id]);
  }

  cancel(): void { this.router.navigate(['/employees']); }
}