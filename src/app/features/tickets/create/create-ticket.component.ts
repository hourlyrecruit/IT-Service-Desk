import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '../../../core/constants';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="stage" (mousemove)="tilt($event)" (mouseleave)="reset()"
         [style.--rx]="rx() + 'deg'" [style.--ry]="ry() + 'deg'">

      <!-- animated background -->
      <div class="grid"></div>
      @for (d of dots; track $index) {
        <i class="dot" [style.left.%]="d.x" [style.top.%]="d.y" [style.width.px]="d.s" [style.height.px]="d.s" [style.animation-delay.s]="d.t"></i>
      }
      <span class="cube" style="left:7%;top:12%"></span>
      <span class="cube" style="right:9%;top:20%;animation-delay:-2s;width:26px;height:26px"></span>
      <span class="cube" style="left:14%;bottom:14%;animation-delay:-4s;width:22px;height:22px"></span>

      <div class="rig">
        <!-- 3D glass form card -->
        <div class="card3d">
          <h2>Create New Ticket</h2>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="row">
              <div><label>Next Ticket ID</label><input class="id" [value]="nextId()" readonly tabindex="-1" /></div>
              <div><label>Requester</label><input [value]="requester" readonly tabindex="-1" /></div>
            </div>

            <label>Title</label>
            <input formControlName="title" placeholder="Brief summary of the issue" />
            @if (touched('title')) { <div class="err">Title required.</div> }

            <div class="row">
              <div>
                <label>Category</label>
                <select formControlName="category">
                  @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
                </select>
              </div>
              <div>
                <label>Priority</label>
                <select formControlName="priority">
                  @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
                </select>
              </div>
            </div>

            <label>Description</label>
            <textarea formControlName="description" rows="4" placeholder="Detailed description"></textarea>
            @if (touched('description')) { <div class="err">Description required.</div> }

            @if (error()) { <div class="err banner">{{ error() }}</div> }

            <div class="acts">
              <button type="button" class="btn sec" (click)="cancel()">Cancel</button>
              <button type="submit" class="btn go" [disabled]="form.invalid || loading() || done()">Submit Ticket</button>
            </div>
          </form>
        </div>
      </div>

      <!-- success animation -->
      @if (done()) {
        <div class="done" role="status">
          @for (a of burst; track a) { <span class="sp" [style.--a]="a + 'deg'"></span> }
          <h3>Ticket Submitted<br />Successfully</h3>
          <div class="orb">
            <span class="ring"></span><span class="ring r2"></span>
            <svg viewBox="0 0 52 52" width="84" height="84"><path d="M13 27 l9 9 l17 -19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>
          </div>
          <p>{{ success() }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host{display:block}
    .stage{position:relative;min-height:calc(100vh - 130px);display:flex;align-items:center;justify-content:center;padding:36px 16px;overflow:hidden;border-radius:20px;color:#E2E8F0;perspective:1400px;background:radial-gradient(900px 500px at 50% 0,#17294d 0,transparent 70%),radial-gradient(600px 400px at 95% 100%,#102a43 0,transparent 70%),#050914}
    .grid{position:absolute;left:-40%;right:-40%;bottom:-8%;height:50%;transform:rotateX(68deg);transform-origin:50% 100%;background:linear-gradient(rgba(94,234,212,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(94,234,212,.18) 1px,transparent 1px);background-size:46px 46px;-webkit-mask-image:linear-gradient(transparent,#000);mask-image:linear-gradient(transparent,#000);animation:gm 3s linear infinite}
    @keyframes gm{to{background-position:0 46px}}
    .dot{position:absolute;border-radius:50%;background:#7DD3FC;animation:tw 4s ease-in-out infinite}
    @keyframes tw{0%,100%{opacity:.12}50%{opacity:.8;transform:translateY(-12px)}}
    .cube{position:absolute;width:34px;height:34px;border-radius:7px;border:1px solid rgba(255,255,255,.45);background:linear-gradient(135deg,rgba(255,255,255,.32),rgba(255,255,255,.04));box-shadow:0 0 20px rgba(125,211,252,.25);animation:fc 7s ease-in-out infinite}
    @keyframes fc{50%{transform:translateY(-20px) rotate(40deg)}}
    .rig{position:relative;z-index:2;display:flex;justify-content:center;width:100%}
    .card3d{width:100%;max-width:470px;transform:rotateY(var(--ry,-8deg)) rotateX(var(--rx,4deg));transition:transform .18s ease-out;background:linear-gradient(145deg,rgba(255,255,255,.15),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.24);border-radius:22px;backdrop-filter:blur(16px);padding:26px;box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.04) inset;animation:in .9s cubic-bezier(.2,.8,.2,1) backwards}
    @keyframes in{from{opacity:0;transform:rotateY(-45deg) rotateX(16deg) translateY(50px) scale(.88)}}
    h2{margin:0 0 6px;font-size:15px;letter-spacing:1.6px;text-transform:uppercase;color:#fff;text-shadow:0 0 14px rgba(125,211,252,.7)}
    label{display:block;font-size:11px;letter-spacing:.6px;text-transform:uppercase;color:#94A3B8;margin:12px 0 5px}
    input,select,textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;font-size:14px;font-family:inherit;outline:none;transition:.2s;box-sizing:border-box}
    select option{color:#0F172A}
    input::placeholder,textarea::placeholder{color:#64748B}
    input:focus,select:focus,textarea:focus{border-color:#5EEAD4;box-shadow:0 0 0 3px rgba(94,234,212,.22)}
    input[readonly]{cursor:default}
    .id{font-size:16px;font-weight:700;color:#7DD3FC;text-shadow:0 0 12px rgba(125,211,252,.6)}
    textarea{resize:vertical}
    .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .err{color:#FDA4AF;font-size:12px;margin-top:4px}
    .banner{background:rgba(244,63,94,.15);border:1px solid rgba(244,63,94,.4);padding:8px 10px;border-radius:8px;margin-top:10px}
    .acts{display:flex;gap:10px;margin-top:20px}
    .btn{flex:1;padding:13px;border-radius:12px;border:0;font-weight:700;letter-spacing:1px;text-transform:uppercase;font-size:13px;cursor:pointer;position:relative;overflow:hidden;transition:.2s}
    .sec{flex:0 0 auto;padding:13px 20px;background:rgba(255,255,255,.1);color:#E2E8F0;border:1px solid rgba(255,255,255,.2)}
    .go{background:linear-gradient(135deg,#34D399,#10B981);color:#022C22;box-shadow:0 10px 26px rgba(16,185,129,.4)}
    .go::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:sh 2.8s infinite}
    @keyframes sh{to{left:130%}}
    .go:not(:disabled):hover{transform:translateY(-2px)}
    .go:disabled{opacity:.45;cursor:not-allowed}.go:disabled::after{display:none}
    .done{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;background:rgba(4,8,20,.9);backdrop-filter:blur(6px);animation:fd .4s}
    @keyframes fd{from{opacity:0}}
    .done h3{margin:0;text-align:center;font-size:26px;letter-spacing:2px;text-transform:uppercase;color:#6EE7B7;text-shadow:0 0 22px rgba(52,211,153,.7)}
    .done p{margin:0;color:#A7F3D0}
    .orb{position:relative;width:150px;height:150px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#A7F3D0,#34D399 55%,#059669);box-shadow:0 0 70px rgba(52,211,153,.6);animation:pop .7s cubic-bezier(.2,1.4,.4,1)}
    @keyframes pop{from{transform:scale(0)}}
    .orb path{stroke-dasharray:1;stroke-dashoffset:1;animation:ck .6s .4s ease-out forwards}
    @keyframes ck{to{stroke-dashoffset:0}}
    .ring{position:absolute;inset:-26px;border-radius:50%;border:2px solid rgba(110,231,183,.35);border-top-color:#fff;animation:sp 2.2s linear infinite}
    .r2{inset:-44px;transform:rotateX(65deg);animation-duration:3.4s;animation-direction:reverse}
    @keyframes sp{to{rotate:360deg}}
    .sp{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#6EE7B7;box-shadow:0 0 10px #34D399;transform:rotate(var(--a));animation:bu 1.4s .3s ease-out forwards;opacity:0}
    @keyframes bu{0%{opacity:1;transform:rotate(var(--a)) translateX(60px)}100%{opacity:0;transform:rotate(var(--a)) translateX(230px)}}
    @media (prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}.orb path{stroke-dashoffset:0}}
    @media (max-width:520px){.row{grid-template-columns:1fr}.card3d{padding:18px}}
  `],
})
export class CreateTicketComponent {
  private fb = inject(FormBuilder);
  private tickets = inject(TicketService);
  private auth = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');
  success = signal('');
  categories = TICKET_CATEGORIES;
  priorities = TICKET_PRIORITIES;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    category: ['Software', [Validators.required]],
    priority: ['Medium', [Validators.required]],
  });

  // ---- visual-only state (animations) ----
  done = signal(false);
  rx = signal(4);
  ry = signal(-8);
  requester = this.auth.currentUser()?.name ?? '';
  dots = Array.from({ length: 30 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 100, s: 1 + (i % 3), t: (i % 7) * 0.6 }));
  burst = Array.from({ length: 24 }, (_, i) => i * 15);

  nextId = computed(() => `INC-${new Date().getFullYear()}-${String(this.tickets.tickets().length + 1).padStart(5, '0')}`);

  tilt(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    this.ry.set(Math.round((-8 + px * 14) * 10) / 10);
    this.rx.set(Math.round((4 - py * 12) * 10) / 10);
  }
  reset(): void { this.rx.set(4); this.ry.set(-8); }

  // ---- original logic (unchanged) ----
  touched(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.touched && c.invalid;
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    try {
      const v = this.form.value;
      const t = this.tickets.createTicket({
        title: v.title!,
        description: v.description!,
        category: v.category as any,
        priority: v.priority as any,
      });
      this.success.set(`Ticket ${t.ticketNumber} created.`);
      this.error.set('');
      this.done.set(true);
      setTimeout(() => this.router.navigate(['/tickets', t.id]), 2600);
    } catch (e: any) {
      this.error.set(e?.message || 'Failed to create ticket.');
    } finally {
      this.loading.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/tickets']); }
}