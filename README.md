# Employee Onboarding Portal

A checklist-driven IT access provisioning workflow for managing new employee onboarding. Built with React, Node.js/Express, and SQLite.

## Features

- **Dashboard** — overview of all employees with status filters (pending / in progress / completed) and per-employee progress bars
- **16 pre-seeded IT checklist tasks** across 5 categories: Account Setup, Device & Access, Software, HR & Compliance, and Orientation
- **Per-employee checklist** — click a checkbox to cycle task status (`pending → in progress → completed`), skip optional tasks, and add notes
- **Auto status sync** — employee overall status updates automatically as required tasks are completed
- **New employee form** — captures name, email, department, role, start date, and manager; auto-generates all checklist rows on creation

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, React Router v6, Axios  |
| Backend  | Node.js, Express 4                |
| Database | SQLite via `better-sqlite3`       |

## Project Structure

```
Employee-Onboarding-Portal/
├── backend/
│   ├── database.js        # SQLite schema + checklist seed data
│   ├── server.js          # Express app entry point
│   └── routes/
│       ├── employees.js   # CRUD for employees
│       └── tasks.js       # Task status updates + templates
├── frontend/
│   └── src/
│       ├── api.js         # Axios API client
│       ├── App.js         # Router + sidebar layout
│       └── pages/
│           ├── Dashboard.js       # Employee grid + stats
│           ├── EmployeeDetail.js  # Checklist view
│           └── NewEmployee.js     # Create employee form
└── package.json           # Root scripts (concurrently)
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
git clone <repo-url>
cd Employee-Onboarding-Portal
npm run install:all
```

### Run (development)

```bash
npm run dev
```

This starts both servers concurrently:

- Backend API: `http://localhost:3001`
- Frontend: `http://localhost:3000`

Or run them separately:

```bash
# Terminal 1 — backend
cd backend && node server.js

# Terminal 2 — frontend
cd frontend && npm start
```

## API Reference

### Employees

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/api/employees`      | List all employees with task progress |
| GET    | `/api/employees/:id`  | Get employee + full task list         |
| POST   | `/api/employees`      | Create employee (auto-creates tasks)  |
| PATCH  | `/api/employees/:id`  | Update employee fields or status      |
| DELETE | `/api/employees/:id`  | Delete employee and all tasks         |

**POST /api/employees body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "department": "Engineering",
  "role": "Senior Engineer",
  "start_date": "2026-05-01",
  "manager": "John Doe"
}
```

### Tasks

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| PATCH  | `/api/tasks/:id`      | Update task status/notes       |
| GET    | `/api/tasks/templates`| List all checklist templates   |

**PATCH /api/tasks/:id body:**
```json
{
  "status": "completed",
  "notes": "Provisioned via IT portal",
  "completed_by": "it-admin"
}
```

Valid statuses: `pending`, `in_progress`, `completed`, `skipped`

## Default Checklist

| Category         | Task                        | Required |
|------------------|-----------------------------|----------|
| Account Setup    | Create corporate email      | Yes      |
| Account Setup    | Set up Slack account        | Yes      |
| Account Setup    | Create AD/LDAP account      | Yes      |
| Account Setup    | Enable MFA                  | Yes      |
| Device & Access  | Issue laptop/hardware       | Yes      |
| Device & Access  | VPN access                  | Yes      |
| Device & Access  | Badge / physical access     | Yes      |
| Software         | GitHub / GitLab access      | Yes      |
| Software         | Jira / project tool access  | Yes      |
| Software         | Confluence / Wiki access    | No       |
| Software         | Cloud console access        | No       |
| HR & Compliance  | HR system enrollment        | Yes      |
| HR & Compliance  | Security training           | Yes      |
| HR & Compliance  | Sign acceptable-use policy  | Yes      |
| Orientation      | Welcome meeting scheduled   | Yes      |
| Orientation      | IT orientation completed    | No       |

## Database

SQLite database is created automatically at `backend/onboarding.db` on first run. The file is excluded from version control via `.gitignore`.

Schema tables: `employees`, `checklist_templates`, `employee_tasks`.
