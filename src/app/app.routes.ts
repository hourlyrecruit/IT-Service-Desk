import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';

import { TicketListComponent } from './features/tickets/list/ticket-list.component';

//import { TicketListComponent } from './features/tickets/list/ticket-list.component';
import { CreateTicketComponent } from './features/tickets/create/create-ticket.component';
import { TicketDetailsComponent } from './features/tickets/details/ticket-details.component';
import { EmployeeListComponent } from './features/employees/list/employee-list.component';
import { AddEmployeeComponent } from './features/employees/add/add-employee.component';
import { EditEmployeeComponent } from './features/employees/edit/edit-employee.component';
import { EmployeeDetailsComponent } from './features/employees/details/employee-details.component';
import { SlaComponent } from './features/sla/sla.component';
import { ReportsComponent } from './features/reports/reports.component';
import { KnowledgeListComponent } from './features/knowledge-base/list/knowledge-list.component';
import { KnowledgeDetailsComponent } from './features/knowledge-base/details/knowledge-details.component';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { authGuard, roleGuard } from './core/guards/auth.guard';
//import { HomeComponent } from './features/home/home.component';
import { HomeComponent } from './features/home/home.component';


export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'tickets', component: TicketListComponent },
      { path: 'tickets/create', component: CreateTicketComponent },
      { path: 'tickets/:id', component: TicketDetailsComponent },
      { path: 'employees', component: EmployeeListComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN'])] },
      { path: 'employees/add', component: AddEmployeeComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN'])] },
      { path: 'employees/:id', component: EmployeeDetailsComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN'])] },
      { path: 'employees/:id/edit', component: EditEmployeeComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN'])] },
      { path: 'sla', component: SlaComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN', 'SUPPORT_AGENT'])] },
      { path: 'reports', component: ReportsComponent, canActivate: [roleGuard(['SUPER_ADMIN', 'IT_ADMIN', 'MANAGER'])] },
      { path: 'knowledge', component: KnowledgeListComponent },
      { path: 'knowledge/:id', component: KnowledgeDetailsComponent },
      { path: 'notifications', component: NotificationsComponent },
    ],
  },
  { path: '**', redirectTo: 'login' },
];