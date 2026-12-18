<div align="center">

<img src="docs/assets/banner.svg" alt="PeopleOS — HR & Workforce Management" width="100%">

<h1>PeopleOS</h1>

<p>
  <a href="https://github.com/euron-sde-team/people-os/stargazers"><img alt="Star this repo" src="https://img.shields.io/github/stars/euron-sde-team/people-os?style=social&label=Star"></a>
  <a href="https://github.com/euron-sde-team/people-os/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/euron-sde-team/people-os?style=flat&color=de3151"></a>
  <a href="https://github.com/euron-sde-team/people-os/pulls"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-34d399?style=flat"></a>
  <a href="https://euron.one/code-agent"><img alt="Built with Euron Code" src="https://img.shields.io/badge/built_with-Euron_Code-6d28d9?style=flat"></a>
</p>

</div>

Lightweight HR & workforce management for startups and SMEs — an employee
directory, leave approval workflow, recruitment pipeline and performance
reviews in one app.

**Stack:** React 19 + Vite + TypeScript + Tailwind CSS 4 (frontend) · Python 3.12 + FastAPI + SQLAlchemy 2 + SQLite (backend)

## Screenshots

| Dashboard | Employee Directory |
|---|---|
| ![Dashboard](docs/assets/screenshots/01-dashboard.png) | ![Directory](docs/assets/screenshots/02-directory.png) |

| Leave Requests | Recruitment |
|---|---|
| ![Leave](docs/assets/screenshots/03-leave.png) | ![Recruitment](docs/assets/screenshots/04-recruitment.png) |

| Reviews |
|---|
| ![Reviews](docs/assets/screenshots/05-reviews.png) |

## What it does

- **Employee directory** — people, departments, job titles, salary and status (active / on leave / resigned)
- **Leave management** — requests with type (annual, sick, unpaid), approval workflow, reasons
- **Recruitment pipeline** — job openings per department, candidates moving through applied → screening → interview → offer → hired
- **Performance reviews** — review cycles with ratings and manager feedback
- **Dashboard** — active headcount, departments, pending leave approvals, open positions

## Quick start

```bash
# Backend (terminal 1)
cd backend
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --port 8003

# Frontend (terminal 2)
npm install
npm run dev
```

Open http://localhost:5173 — the Vite dev server proxies `/api` to the backend.
The database is seeded on first start with 4 departments, 6 employees, 3 leave
requests, 3 openings, 3 candidates and 3 reviews.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET/POST | `/api/departments` | List / create departments |
| GET/POST | `/api/employees` | List (filter: `department_id`, `status`) / create |
| GET/PATCH/DELETE | `/api/employees/{id}` | Read / update / remove |
| GET/POST | `/api/leave-requests` | List (filter: `employee_id`, `status`) / create |
| PATCH | `/api/leave-requests/{id}` | Approve / reject |
| GET/POST | `/api/job-openings` | List (filter: `department_id`, `status`) / create |
| PATCH | `/api/job-openings/{id}` | Move stage |
| GET/POST | `/api/candidates` | List (filter: `job_opening_id`, `stage`) / create |
| PATCH | `/api/candidates/{id}` | Move stage, add notes |
| GET/POST | `/api/reviews` | List (filter: `employee_id`, `status`) / create |
| PATCH | `/api/reviews/{id}` | Set rating + feedback, complete |
| GET | `/api/dashboard` | Headline stats |

## Database contract

| Table | Purpose |
|-------|---------|
| `departments` | Team names — unique |
| `employees` | Profile — email (unique), department FK, title, salary, hire date, status |
| `leave_requests` | Employee FK, leave type, date range, approval status, reason |
| `job_openings` | Position title, department FK, pipeline stage |
| `candidates` | Job opening FK, name, email, stage, resume URL, notes |
| `reviews` | Employee FK, cycle label, status, rating, feedback |

Validation: duplicate department names and duplicate employee emails are
rejected; creating a leave request, candidate or review against a missing
employee/opening/department returns 400; missing rows return 404.

## Tests

```bash
cd backend && .venv/bin/python -m pytest tests -q
```

29 tests covering every router: seeding, CRUD, filters, duplicate and
not-found cases, and dashboard aggregates.

## Project structure

```
backend/
  app/
    main.py          create_app(db_url) factory + module-level app
    database.py      engine, session factory, FK pragma
    models.py        ORM models + enums
    schemas.py       Pydantic request/response models
    seed.py          demo data
    routers/         departments, employees, leave, recruitment, reviews, dashboard
  tests/test_api.py  29 API tests (temp SQLite per test)
src/
  App.tsx            nav shell + views
  components/        DashboardWidget, Directory, Leave, Recruitment, Reviews
  lib/api.ts         typed API client
```

## License

MIT — see [LICENSE](LICENSE).

---

<h3 align="center">Built with Euron Code</h3>
<p align="center">This repository was built with <b><a href="https://euron.one/code-agent">Euron Code</a></b>, the terminal coding agent for Euron students — from the people who build these platforms. If you like how this repository is built, come and see what we build with it.</p>