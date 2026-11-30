import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <div class="layout">
      <div class="sidebar-wrap" [class.open]="mobileOpen()">
        <app-sidebar [collapsed]="collapsed()" (toggle)="toggleCollapse()" />
      </div>
      @if (mobileOpen()) { <div class="overlay" (click)="mobileOpen.set(false)"></div> }
      <div class="main">
        <app-header (menuToggle)="mobileOpen.set(!mobileOpen())" />
        <div class="content">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout { display:flex; height:100vh; overflow:hidden; }
    .sidebar-wrap { transition:transform .2s; }
    .main { flex:1; display:flex; flex-direction:column; overflow:hidden; background:#F8FAFC; }
    .content { flex:1; overflow:auto; padding:20px; }
    .overlay { display:none; }
    @media (max-width:768px) {
      .sidebar-wrap { position:fixed; left:0; top:0; bottom:0; z-index:30; transform:translateX(-100%); }
      .sidebar-wrap.open { transform:translateX(0); }
      .overlay { display:block; position:fixed; inset:0; background:rgba(0,0,0,.4); z-index:20; }
    }
  `],
})
export class MainLayoutComponent {
  collapsed = signal(false);
  mobileOpen = signal(false);
  toggleCollapse(): void { this.collapsed.update((v) => !v); }
}