# IT Service Desk & Incident Management Portal

A frontend-only Angular 22 application for IT service desk and incident management, using LocalStorage for demo persistence.

## Technology Stack
- Angular 22 (standalone components)
- TypeScript
- HTML / SCSS
- Angular Router
- Reactive Forms
- RxJS
- LocalStorage

## Features
- Mock authentication with 5 roles (Super Admin, IT Admin, Support Agent, Employee, Manager)
- Role-based navigation and route protection
- Ticket creation, listing, details, assignment, priority/status changes, comments, history
- Dashboard with dynamic stats and charts
- Employee CRUD and agent directory
- SLA monitoring with countdown and breach detection
- Reports (volume, priority, category, resolution, SLA, agent workload)
- Knowledge base with search and related articles
- Notification center with unread count

## Folder Structure
See `src/app/` with `core/`, `shared/`, `layout/`, `features/`, `mock-data/`.

## Installation
```bash
npm install
```

## Development
```bash
npm start
```
Opens at http://localhost:4200

## Build
```bash
npm run build
```

## Demo User Accounts
Password for all: `password123`

| Role | Email |
|------|-------|
| Super Admin | superadmin@itsd.com |
| IT Admin | itadmin@itsd.com |
| Support Agent (active) | alice@itsd.com, bob@itsd.com |
| Support Agent (inactive) | carol@itsd.com |
| Employee | john@itsd.com, jane@itsd.com |
| Manager | mike@itsd.com |

You can also register a new employee account.

## Application Routes
- /login, /register
- /dashboard
- /tickets, /tickets/create, /tickets/:id
- /employees, /employees/add, /employees/:id, /employees/:id/edit
- /sla
- /reports
- /knowledge, /knowledge/:id
- /notifications

## LocalStorage Details
Keys are versioned: `itsd:v1:<name>` (users, tickets, notifications, slaPolicies, knowledge, session, seeded). Clear via browser devtools or app logout+clear.

## SLA (Prototype)
Uses calendar time (minutes) for all priorities. Medium/Low policies described as business hours but approximated as calendar hours in this prototype. Not business-hour accurate.

## Known Limitations
- Frontend-only; no backend or real authentication.
- Passwords stored in plain text in LocalStorage (demo only).
- No real-time updates; data persists in browser LocalStorage.
- No file attachments.
- Basic charts (CSS bars) only.
- Ticket number sequence based on count; not gap-safe.

## Future Backend Integration
- Replace LocalStorage with REST/GraphQL API.
- Real authentication (JWT/OAuth), password hashing.
- Server-side pagination, filtering, search.
- Real business-hour SLA calculations.
- File attachments, email notifications.
- Role/permission management.