# Hospital Management System

A role-based hospital management platform with a NestJS REST API and a Next.js frontend, built as a university project for Advanced Programming in Web Technologies.

The system separates Admin, Doctor, Patient and Receptionist responsibilities across a single shared PostgreSQL schema, with JWT authentication and role-based access control on every protected endpoint.

---

## Contribution note

This was a four-person group project. **The Admin module and the entire frontend are my work.** The shared entity schema and the initial module structure (`shared-core/`, and the entity files under `doctor/`, `patient/`, `receptionist/`) were designed collaboratively; the controllers and services in those three modules are unimplemented scaffolds.

---

## Tech stack

**Backend** — NestJS, TypeORM, PostgreSQL, Passport JWT, bcrypt, class-validator, Nodemailer, Pusher

**Frontend** — Next.js (App Router), TypeScript, Tailwind CSS, daisyUI, Axios, Zod, react-hook-form

---

## Features

### Authentication and authorisation
- JWT issued on login, verified by a custom guard on every protected route
- Passwords hashed with bcrypt (cost factor 10)
- Role-based access — admin-only routes reject valid tokens carrying any other role
- Account activation and deactivation, enforced at login

### Admin module
- Full user CRUD across all four roles
- Department management, including assigning doctors to departments
- Permission definitions and per-user permission assignment
- Dashboard with live counts, role breakdown, today's appointments and doctors on duty
- Automated email on account creation and status change
- Real-time notifications broadcast to every open browser session

### Public site
- Server-rendered department and specialist listings, fetched from a public API endpoint that exposes no personal data

---

## Architecture

```
Request
  → Guard          JWT signature, expiry, role        401 / 403
  → Pipe           DTO validation, UUID parsing       400
  → Controller     routing only
  → Service        business logic                     404 / 409
  → Repository     TypeORM → PostgreSQL
  → Filter         consistent JSON error shape
```

### Database relationships

| Type | Example |
|---|---|
| One-to-One | `admins.userId → users.id` (also doctors, patients, receptionists) |
| One-to-Many | `doctors.departmentId → departments.id` |
| Many-to-Many | `permissions_users_users` junction table |

A single `users` table holds every account, with a `role` enum distinguishing them. Each role has a profile table extending it one-to-one, so authentication logic stays centralised while domain data remains normalised.

### Rendering strategy

Public pages are server-rendered — their data needs no authentication, so fetching on the server gives a faster first paint and search-engine-visible HTML.

Admin pages are client-rendered, because the JWT is held in `localStorage`, which only exists in the browser. A server component cannot attach the `Authorization` header the API guards require.

---

## API endpoints

### Admin — `/admin`

| Method | Route | Purpose |
|---|---|---|
| POST | `/admin/login` | authenticate, returns a JWT |
| GET | `/admin/users` | list all accounts |
| GET | `/admin/users/:id` | one account |
| POST | `/admin/users` | create an account |
| PUT | `/admin/users/:id` | update an account |
| PATCH | `/admin/users/:id/status` | activate or deactivate |
| DELETE | `/admin/users/:id` | remove an account |
| GET | `/admin/permissions` | list permissions |
| POST | `/admin/permissions` | create a permission |
| GET | `/admin/users/:id/permissions` | a user's permissions |
| PUT | `/admin/users/:id/permissions` | assign permissions |

### Departments — `/departments`

| Method | Route | Purpose |
|---|---|---|
| GET | `/departments` | list |
| GET | `/departments/:id` | one, with its doctors |
| POST | `/departments` | create |
| PUT | `/departments/:id` | update |
| DELETE | `/departments/:id` | remove |
| PUT | `/departments/:id/doctors/:doctorId` | assign a doctor |

### Overview — `/admin/overview`

| Method | Route | Purpose |
|---|---|---|
| GET | `/admin/overview/appointments-today` | today's appointments |
| GET | `/admin/overview/doctors-on-duty` | doctors with today's load |

### Public — `/public`

| Method | Route | Purpose |
|---|---|---|
| GET | `/public/departments` | departments, no auth required |
| GET | `/public/departments/:id` | one department and its specialists |

All routes except `/admin/login` and `/public/*` require `Authorization: Bearer <token>`.

---

## Running locally

### Prerequisites

Node.js 20+, PostgreSQL 14+, npm

### Database

```sql
CREATE DATABASE hospital_db;
```

Tables are created automatically on first run via TypeORM's `synchronize`.

### Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in your values
npm run start:dev
```

Runs on `http://localhost:3000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # then fill in your values
npm run dev -- -p 3001
```

Runs on `http://localhost:3001`.

### Creating the first admin

Every user-creation route requires an admin token, and a fresh database has no admin. Comment out `@UseGuards(AdminRolesGuard)` on `POST /admin/users` in `backend/src/admin/controllers/admin.controller.ts`, create one account with `"role": "admin"`, then restore the guard.

---

## Environment variables

### `backend/.env`

| Variable | Purpose |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL connection |
| `JWT_SECRET`, `JWT_EXPIRES` | token signing |
| `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` | Gmail SMTP (app password, not the account password) |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER` | real-time notifications |

### `frontend/.env.local`

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_ENDPOINT` | API URL for client components |
| `API_ENDPOINT` | API URL for server components |
| `NEXT_PUBLIC_PUSHER_KEY`, `NEXT_PUBLIC_PUSHER_CLUSTER` | notification subscription |

Only the Pusher key and cluster reach the browser. The secret stays server-side.

---

## Project structure

```
backend/src/
├── admin/                    implemented
│   ├── controllers/          admin, department, overview, public
│   ├── services/             business logic
│   ├── dto/                  request validation
│   ├── entities/             department, permission, user-status
│   └── security/             roles guard, exception filter
├── doctor/                   entities only
├── patient/                  entities only
├── receptionist/             entities only
├── shared-core/              shared User entity and Role enum
└── database/                 TypeORM configuration

frontend/
├── app/
│   ├── admin/                client-rendered, JWT required
│   ├── services/             server-rendered, public
│   ├── about/                server-rendered
│   └── login/, register/
└── components/               header, navigation, field, sidebar, notifications
```

---

## Known limitations

Documented deliberately rather than left to be discovered.

**Account status lives in a side table.** The shared `User` entity could not be modified, so `isActive` is stored in `admin_user_status`. Only code that checks that table enforces deactivation — it is not applied system-wide.

**JWTs cannot be revoked.** A deactivated admin's existing token works until it expires. Mitigated by a one-hour expiry; a blacklist or a per-request database check would fix it at the cost of statelessness.

**The token is in `localStorage`**, readable by any script on the page. An httpOnly cookie would be safer and would also permit server-rendering the admin pages.

**`getUsers` performs N+1 queries** — one for the list, then one per user for status. A join would be better at scale.

**Email and notifications block the request.** A queue with retries would return immediately and handle failures properly.

**`synchronize: true`** is used for development. Production requires migrations, since synchronize can drop columns to force a schema match.

**Route protection on the frontend is a convenience only.** The real defence is the API guard — an unauthenticated visitor reaching `/admin` sees an empty shell and no data.

---

## License

MIT
