import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DEPARTMENTS } from '../../../core/constants';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="card">
        <h1>Create Account</h1>
        <p class="sub">Register as an employee</p>

<p class="sub">Join IT Service Desk to raise tickets, track SLAs and get faster IT support</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Name</label>
          <input formControlName="name" />
          @if (touched('name')) { <div class="err">Name required.</div> }
          <label>Email</label>
          <input type="email" formControlName="email" />
          @if (touched('email')) { <div class="err">Valid email required.</div> }
          <label>Department</label>
          <select formControlName="department">
            @for (d of departments; track d) { <option [value]="d">{{ d }}</option> }
          </select>
          <label>Password</label>
          <input type="password" formControlName="password" />
          @if (touched('password')) { <div class="err">Min 6 characters.</div> }
          <label>Confirm Password</label>
          <input type="password" formControlName="confirmPassword" />
          @if (form.hasError('mismatch') && form.get('confirmPassword')?.touched) { <div class="err">Passwords do not match.</div> }
          @if (error()) { <div class="err banner">{{ error() }}</div> }
          @if (success()) { <div class="ok banner">{{ success() }}</div> }
          <button type="submit" [disabled]="form.invalid">Register</button>
        </form>
        <p class="foot">Already have account? <a routerLink="/login">Login</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:#F8FAFC; }
    .card { background:#fff; padding:32px; border-radius:12px; box-shadow:0 4px 20px rgba(0,0,0,.08); width:100%; max-width:420px; }
    h1 { margin:0 0 4px; color:#0F172A; }
    .sub { color:#64748B; margin:0 0 20px; }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin:12px 0 4px; }
    input, select { width:100%; padding:10px; border:1px solid #E2E8F0; border-radius:8px; font-size:14px; box-sizing:border-box; }
    button { width:100%; margin-top:20px; padding:12px; background:#2563EB; color:#fff; border:none; border-radius:8px; font-size:15px; font-weight:600; cursor:pointer; }
    button:disabled { opacity:.6; cursor:not-allowed; }
    .err { color:#DC2626; font-size:12px; margin-top:4px; }
    .ok { color:#16A34A; font-size:12px; margin-top:4px; }
    .banner { padding:8px; border-radius:6px; margin-top:8px; }
    .err.banner { background:#FEE2E2; }
    .ok.banner { background:#DCFCE7; }
    .foot { margin-top:16px; text-align:center; font-size:14px; }
  `],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  error = signal('');
  success = signal('');
  departments = DEPARTMENTS;

  form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    department: ['IT', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  }, { validators: (g) => {
    const p = g.get('password')?.value;
    const c = g.get('confirmPassword')?.value;
    return p === c ? null : { mismatch: true };
  } });

  touched(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.touched && c.invalid;
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.value;
    const res = this.auth.register({ name: v.name!, email: v.email!, department: v.department!, password: v.password! });
    if (res.success) {
      this.success.set(res.message);
      this.error.set('');
      setTimeout(() => this.router.navigate(['/login']), 1200);
    } else {
      this.error.set(res.message);
    }
  }
}