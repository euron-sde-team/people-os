<p align="center">
  <img src="docs/assets/banner.svg" alt="PeopleOS: lightweight HR & workforce management for startups and SMEs" width="100%">
</p>

<h1 align="center">PeopleOS</h1>

<p align="center">
  <img alt="Open source" src="https://img.shields.io/badge/open_source-%E2%9D%A4-0891b2?style=flat">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0e7490?style=flat"></a>
  <img alt="React 19 + Vite" src="https://img.shields.io/badge/React_19_%2B_Vite-61DAFB?style=flat&logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white">
  <img alt="Python 3.12 + FastAPI" src="https://img.shields.io/badge/Python_3.12_%2B_FastAPI-009688?style=flat&logo=fastapi&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-29_passing-34d399?style=flat">
  <br>
  <a href="https://github.com/euron-sde-team/people-os/stargazers"><img alt="Star this repo" src="https://img.shields.io/github/stars/euron-sde-team/people-os?style=social&label=Star%20this%20repo"></a>
  <a href="https://github.com/euron-sde-team/people-os/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/euron-sde-team/people-os?style=flat&color=0891b2"></a>
  <a href="https://github.com/euron-sde-team/people-os/pulls"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-34d399?style=flat"></a>
  <a href="https://euron.one/code-agent"><img alt="Built with Euron Code" src="https://img.shields.io/badge/built_with-Euron_Code-6d28d9?style=flat"></a>
</p>

<p align="center">
  <b><a href="#-what-it-does">What it does</a></b> ·
  <b><a href="#%EF%B8%8F-screenshots">Screenshots</a></b> ·
  <b><a href="#-quick-start">Quick start</a></b> ·
  <b><a href="#-api">API</a></b> ·
  <b><a href="#%EF%B8%8F-database-contract">Database contract</a></b> ·
  <b><a href="#-tests">Tests</a></b> ·
  <b><a href="#-architecture">Architecture</a></b>
</p>

**PeopleOS** is a lightweight HR & workforce management platform for startups
and SMEs — an employee directory, leave approval workflow, recruitment pipeline
and performance reviews in one full-stack app.

**Stack:** React 19 + Vite + TypeScript + Tailwind CSS 4 (frontend) · Python 3.12 + FastAPI + SQLAlchemy 2 + SQLite (backend)

## ✨ What it does

- **Employee directory** — people, departments, job titles, salary and status (active / on leave / resigned)
- **Leave management** — requests with type (annual, sick, unpaid), approval workflow, reasons
- **Recruitment pipeline** — job openings per department, candidates moving through applied → screening → interview → offer → hired
- **Performance reviews** — review cycles with ratings and manager feedback
- **Dashboard** — active headcount, departments, pending leave approvals, open positions

## 🖼️ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/01-dashboard.png" alt="PeopleOS dashboard with headline HR stats"><br><sub><b>Dashboard.</b> Headline stats at a glance — active headcount, departments, pending leave approvals and open positions.</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/02-directory.png" alt="Employee directory with departments and statuses"><br><sub><b>Employee directory.</b> Every person with department, job title, salary and status (active / on leave / resigned).</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/03-leave.png" alt="Leave requests with approval workflow"><br><sub><b>Leave requests.</b> Leave requests by type (annual, sick, unpaid) with dates, reasons and one-click approve / reject.</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/04-recruitment.png" alt="Recruitment pipeline with candidates across hiring stages"><br><sub><b>Recruitment.</b> Job openings per department with candidates moving through applied → screening → interview → offer → hired.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/05-reviews.png" alt="Performance review cycles with ratings and feedback"><br><sub><b>Performance reviews.</b> Review cycles with per-employee ratings and manager feedback.</sub></td>
    <td width="50%"></td>
  </tr>
</table>

## ⚡ Quick start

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

## 🔌 API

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

## 🗄️ Database contract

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

## 🧪 Tests

```bash
cd backend && .venv/bin/python -m pytest tests -q
```

29 tests covering every router: seeding, CRUD, filters, duplicate and
not-found cases, and dashboard aggregates. Each test builds its own app with
`create_app()` against a fresh temp SQLite file, so the suite is fully isolated
and needs no network.

## 🏗️ Architecture

PeopleOS is a React 19 single-page frontend (Vite dev server on :5173) talking
over a proxied `/api` to a FastAPI backend on :8003 backed by SQLAlchemy 2 and a
single SQLite file. The backend uses an application-factory pattern — a
`create_app()` factory with a `Database` object on app state, handed to routers
through a shared `get_db` dependency that opens one committed session per
request — and a lifespan hook that creates the tables and seeds demo data only
when the database is empty, while routers enforce validation with explicit
400/404 responses. The frontend is a single React component with hash-mirrored
tabs (no client router) talking to a small typed fetch client over the Vite
`/api` proxy.

Full architecture document → [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

### Design decisions

- **Application-factory pattern** — `create_app()` factory with a `Database` object on app state, handed to routers through a shared `get_db` dependency that opens one committed session per request. Every test builds its own app against a fresh temp SQLite file.
- **Single React component** — hash-mirrored tabs (no client router), one typed fetch client over the Vite `/api` proxy. The frontend is thin views over the backend; no state management library.
- **Explicit validation** — routers enforce constraints with explicit 400/404 responses (duplicate emails, missing employees, invalid stages). No middleware magic; validation is inline and obvious.
- **Demo data seeding** — the lifespan hook creates tables and seeds demo data (4 departments, 6 employees, 3 leave requests, 3 openings, 3 candidates, 3 reviews) only when the database is empty. Delete the SQLite file to reset.

<h3 align="center">Built with Euron Code</h3>

<p align="center">This repository was built with <b><a href="https://euron.one/code-agent">Euron Code</a></b>, the terminal coding agent for Euron students — from the people who build these platforms. If you like how this repository is built, come and see what we build with it.</p>

<p align="center">
  <a href="https://euron.one"><img src="https://img.shields.io/badge/Euron-learn_with_industry_experts-6d28d9?style=flat" alt="Euron"></a>
  <a href="https://www.instagram.com/euron_official"><img src="https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white" alt="Instagram"></a>
  <a href="https://www.linkedin.com/company/euronone/posts/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="https://x.com/euron712"><img src="https://img.shields.io/badge/X-000000?style=flat-square&logo=x&logoColor=white" alt="X"></a>
  <a href="https://www.youtube.com/@Euron-official"><img src="https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube"></a>
</p>

---

## 📚 Table of contents

- [What it does](#-what-it-does)
- [Screenshots](#%EF%B8%8F-screenshots)
- [Quick start](#-quick-start)
- [API](#-api)
- [Database contract](#%EF%B8%8F-database-contract)
- [Tests](#-tests)
- [Architecture](#-architecture)
- [Architecture (full document)](docs/ARCHITECTURE.md)
- [Contributing](#-contributing)
- [License](#-license)

## 🤝 Contributing

Issues and pull requests are welcome. Please run
`cd backend && .venv/bin/python -m pytest tests -q` before opening a PR — the
suite must stay green.

## 📄 License

[MIT](LICENSE) © ENGAGESPHERE TECHNOLOGY PRIVATE LIMITED