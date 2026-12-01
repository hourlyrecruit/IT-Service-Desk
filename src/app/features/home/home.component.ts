import { AfterViewInit, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Ico { d: string; }

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements AfterViewInit {
  readonly menuOpen = signal(false);
  readonly currentYear = new Date().getFullYear();

  // Outer orbit (8 icons) and inner orbit (5 icons) – single-path line icons
  readonly outer: Ico[] = [
    { d: 'M3 6h18v12H3z M3 6l9 7 9-7' },
    { d: 'M5 5h14v10H5z M2 19h20' },
    { d: 'M2 9a15 15 0 0 1 20 0 M5 13a10 10 0 0 1 14 0 M8.5 16.5a5 5 0 0 1 7 0 M12 20h.01' },
    { d: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M11 18h2' },
    { d: 'M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1A3.5 3.5 0 0 1 17 18z' },
    { d: 'M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3' },
    { d: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 12h6 M9 16h6' },
    { d: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2' },
  ];
  readonly inner: Ico[] = [
    { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18' },
    { d: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
    { d: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z' },
    { d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5' },
    { d: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4' },
  ];
  readonly person = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0';
  readonly bars = [30, 55, 40, 70, 50, 85, 60, 95, 65, 80, 55, 90, 70, 100];

  readonly features = [
    { t: 'Smart Ticketing', p: 'Create, assign and track every request from open to resolved with full history.', d: 'M6 3h9l4 4v14H6z M15 3v4h4 M9 12h6 M9 16h6' },
    { t: 'SLA Monitoring', p: 'Live SLA timers and breach alerts keep your team ahead of every deadline.', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2' },
    { t: 'Knowledge Base', p: 'Searchable articles so employees solve common issues without waiting.', d: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z' },
    { t: 'Role-based Access', p: 'Super admin, IT admin, agent, manager and employee views, each secure.', d: 'M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3' },
    { t: 'Reports & Insights', p: 'Dashboards and reports that show performance, workload and trends.', d: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2' },
    { t: 'Instant Notifications', p: 'Be notified the moment a ticket is assigned, updated or escalated.', d: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4' },
  ];
  readonly steps = [
    { n: '01', t: 'Raise a ticket', p: 'Describe the issue, set a priority and submit in seconds.' },
    { n: '02', t: 'Get assigned', p: 'The right support agent picks it up with SLA clock running.' },
    { n: '03', t: 'Resolved fast', p: 'Track progress live, get notified and close the loop.' },
  ];
  readonly stats = [
    { v: '99.9%', l: 'Uptime' }, { v: '24/7', l: 'Support' }, { v: '5', l: 'User roles' }, { v: '<1m', l: 'To raise a ticket' },
  ];

  toggleMenu(): void { this.menuOpen.update(v => !v); }
  closeMenu(): void { this.menuOpen.set(false); }

  scrollToSection(id: string): void {
    this.closeMenu();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngAfterViewInit(): void {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('reveal-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }
}