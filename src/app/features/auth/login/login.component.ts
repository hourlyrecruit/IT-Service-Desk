import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="card">
        <h1>IT Service Desk</h1>
        <p class="sub">Sign in to your account</p>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Email</label>
          <input type="email" formControlName="email" placeholder="you@itsd.com" />
          @if (form.get('email')?.touched && form.get('email')?.invalid) { <div class="err">Valid email required.</div> }
          <label>Password</label>
          <input type="password" formControlName="password" placeholder="••••••••" />
          @if (form.get('password')?.touched && form.get('password')?.invalid) { <div class="err">Password required.</div> }
          @if (error()) { <div class="err banner">{{ error() }}</div> }
          <button type="submit" [disabled]="form.invalid || loading()">Sign In</button>
        </form>
        <p class="foot">No account? <a routerLink="/register">Register</a></p>
        <div class="demo">
          <strong>Demo accounts (password: password123)</strong>
          <div>superadmin@itsd.com, itadmin@itsd.com, alice@itsd.com, john@itsd.com, mike@itsd.com</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:#F8FAFC; }
    .card { background:#fff; padding:32px; border-radius:12px; box-shadow:0 4px 20px rgba(0,0,0,.08); width:100%; max-width:420px; }
    h1 { margin:0 0 4px; color:#0F172A; }
    .sub { color:#64748B; margin:0 0 20px; }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin:12px 0 4px; }
    input { width:100%; padding:10px; border:1px solid #E2E8F0; border-radius:8px; font-size:14px; box-sizing:border-box; }
    button { width:100%; margin-top:20px; padding:12px; background:#2563EB; color:#fff; border:none; border-radius:8px; font-size:15px; font-weight:600; cursor:pointer; }
    button:disabled { opacity:.6; cursor:not-allowed; }
    .err { color:#DC2626; font-size:12px; margin-top:4px; }
    .banner { background:#FEE2E2; padding:8px; border-radius:6px; margin-top:8px; }
    .foot { margin-top:16px; text-align:center; font-size:14px; }
    .demo { margin-top:20px; padding:12px; background:#F1F5F9; border-radius:8px; font-size:12px; color:#475569; }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.value;
    const res = this.auth.login(email!, password!);
    this.loading.set(false);
    if (res.success) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set(res.message);
    }
  }
}