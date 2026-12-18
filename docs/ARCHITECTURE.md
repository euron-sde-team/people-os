# Architecture

PeopleOS is a lightweight HR and workforce management app: a React 19 single-page frontend served by the Vite dev server, talking over a proxied `/api` to a FastAPI backend backed by SQLAlchemy 2 and a single SQLite file. The backend uses an application-factory pattern so the same `create_app()` serves production (`uvicorn app.main:app`) and tests (one temp SQLite file per test). All domain state — departments, employees, leave requests, job openings, candidates and reviews — lives in six tables with foreign keys enforced at the SQLite level.

## System overview

```mermaid
flowchart LR
    subgraph Frontend["React 19 + Vite (:5173)"]
        App["App.tsx (tab shell + hash routing)"]
        Views["DashboardWidget · Directory · Leave · Recruitment · Reviews"]
        Api["lib/api.ts (typed fetch client)"]
    end

    Proxy["Vite dev proxy /api"]

    subgraph Backend["FastAPI (:8003)"]
        Main["main.py create_app() + lifespan"]
        Routers["routers: departments · employees · leave · recruitment · reviews · dashboard"]
        Deps["deps.get_db (session per request)"]
        Models["models.py (SQLAlchemy 2 ORM)"]
        Seed["seed.py (demo data)"]
    end

    DB[("SQLite peopleos.db")]

    App --> Views --> Api
    Api -->|"fetch /api/*"| Proxy -->|http://localhost:8003| Main
    Main --> Routers --> Deps --> Models
    Main -->|"lifespan: create_all + seed"| Seed
    Models --> DB
```

The browser never calls port 8003 directly: `vite.config.ts` proxies every `/api` request to `http://localhost:8003`, so the frontend needs no API base URL and CORS is only a fallback.

## Backend module map

| File | Responsibility |
|------|----------------|
| `backend/app/main.py` | `create_app(db_url=None)` factory. Builds a `Database`, wires CORS (from `CORS_ORIGINS`, default `http://localhost:5173,http://localhost:3000`), registers `/api/health` and all six routers under the `/api` prefix. A `lifespan` hook runs `db.create_all()` and calls `seed(session)` only when the `departments` table is empty (seed on first start). The module-level `app = create_app()` at the bottom is what `uvicorn app.main:app` runs; tests import `create_app` and pass their own SQLite URL. |
| `backend/app/database.py` | `create_engine_for(url)` builds an engine and, for SQLite, attaches a `connect` event listener that runs `PRAGMA foreign_keys=ON`. The `Database` class holds the engine plus a `sessionmaker(expire_on_commit=False)` and exposes `create_all()`, `drop_all()` and a `session()` context manager that commits on success, rolls back on error and always closes. Default database file: `backend/peopleos.db`, overridable via `DATABASE_URL`. |
| `backend/app/models.py` | All ORM models plus the domain enums (`EmployeeStatus`, `LeaveType`, `LeaveStatus`, `RecruitmentStage`, `ReviewCycleStatus`), declared SQLAlchemy 2 style with `Mapped` / `mapped_column`. |
| `backend/app/schemas.py` | Pydantic request/response models (`DepartmentOut`, `EmployeeCreate/Update/Out`, `LeaveRequestCreate/Update/Out`, `JobOpening*`, `Candidate*`, `Review*`), used as `response_model` on every route. |
| `backend/app/seed.py` | Demo data: 4 departments, 6 employees, 3 leave requests, 3 job openings, 3 candidates, 3 reviews. |
| `backend/app/routers/deps.py` | `get_db(request)` — the shared FastAPI dependency. It reads the `Database` from `request.app.state.db` and yields a session from its context manager, so one session is created, committed and closed per request. |
| `backend/app/routers/departments.py` | `GET/POST /api/departments`; rejects duplicate names with 400. |
| `backend/app/routers/employees.py` | CRUD on `/api/employees` with `department_id` and `status` filters; 400 on duplicate email or unknown department, 404 on missing id, `PATCH` applies only fields present in the body (`exclude_unset`). |
| `backend/app/routers/leave.py` | `/api/leave-requests`: list with `employee_id`/`status` filters, create (defaults to `pending`), `PATCH` to approve or reject. |
| `backend/app/routers/recruitment.py` | `/api/job-openings` and `/api/candidates`: list with filters, create (400 for missing department/opening), `PATCH` to move a candidate through the pipeline or add notes. |
| `backend/app/routers/reviews.py` | `/api/reviews`: list with filters, create (defaults to `draft`), `PATCH` to set rating + feedback and complete a cycle. |
| `backend/app/routers/dashboard.py` | `GET /api/dashboard`: `func.count` aggregates — active headcount, department count, pending leave approvals, openings in active pipeline stages. |

## Frontend module map

| File | Responsibility |
|------|----------------|
| `src/main.tsx` | Mounts `App` into `#root` with Tailwind CSS 4 imported from `index.css`. |
| `src/App.tsx` | The whole navigation shell — there is no client router. A `View` union (`dashboard`, `directory`, `leave`, `recruitment`, `reviews`) drives which component renders; the active view is mirrored into `window.location.hash` and restored on load, giving deep-linkable tabs. Loads the dashboard stats on mount and whenever the dashboard tab is re-entered. |
| `src/lib/api.ts` | Tiny typed client over `fetch`: a generic `req<T>` helper adds JSON headers, throws `Error("<status>: <body>")` on non-2xx and returns `undefined` for 204; exported `get`/`post`/`patch`/`delete` helpers plus named functions (`getDashboard`, `getEmployees`, …) with exported interfaces matching the Pydantic schemas. All paths are relative (`/api/...`) so the Vite proxy handles routing. |
| `src/components/DashboardWidget.tsx` | Headline stat cards from `GET /api/dashboard`. |
| `src/components/Directory.tsx` | Employee table with filters, create/edit/delete via the typed client. |
| `src/components/Leave.tsx` | Leave request list, creation form and approve/reject actions. |
| `src/components/Recruitment.tsx` | Job openings and the candidate pipeline (stage changes, notes). |
| `src/components/Reviews.tsx` | Review cycles with rating + feedback editing. |

## Database contract

Six tables, all keys enforced with `PRAGMA foreign_keys=ON`:

| Table | Key columns | Relationships |
|-------|-------------|---------------|
| `departments` | `id`, `name` (unique) | 1—many to `employees` |
| `employees` | `id`, `email` (unique), `department_id` FK, `job_title`, `salary`, `hire_date`, `status` (enum: active/on_leave/resigned) | belongs to `departments`; has many `leave_requests` and `reviews` |
| `leave_requests` | `id`, `employee_id` FK, `leave_type` (annual/sick/unpaid), `start_date`, `end_date`, `status` (pending/approved/rejected), `reason` | belongs to `employees` |
| `job_openings` | `id`, `title`, `department_id` FK, `status` (RecruitmentStage, default applied) | belongs to `departments`; has many `candidates` |
| `candidates` | `id`, `job_opening_id` FK, `name`, `email`, `stage` (applied/screening/interview/offer/hired/rejected), `resume_url`, `notes` | belongs to `job_openings` |
| `reviews` | `id`, `employee_id` FK, `cycle`, `status` (draft/active/completed), `rating`, `feedback` | belongs to `employees` |

Referential integrity is checked in the routers as well as the DB: creating a leave request, candidate or review against a missing employee/opening returns 400, and duplicate department names or employee emails return 400.

## Key design decisions

- **App factory + module-level app.** `create_app(db_url)` takes the database URL as an argument; the module-level `app = create_app()` exists purely so `uvicorn app.main:app` works. Tests build isolated apps with `create_app("sqlite:///<tmpfile>")`.
- **Seed on first start, not on every start.** The lifespan hook only calls `seed()` when the departments table is empty, so restarting the server preserves user edits while a fresh file gets a full demo dataset.
- **`Database` injected via `request.app.state.db`.** A single `Database` (engine + session factory) is attached to app state; the `get_db` dependency opens a committed-per-request session, so routers never manage engines or connections themselves.
- **Tab-based navigation without a router.** Five views in component state, mirrored to the URL hash — enough deep-linking for a single-screen app, at the cost of no router dependency.
- **Typed API client with plain fetch.** Every endpoint has a TypeScript interface mirroring the Pydantic schemas, so frontend and backend contracts stay in step without code generation.
- **Validation in routers, constraints in the schema.** Uniqueness and reference checks return explicit 400/404 responses; enums and unique columns are additionally enforced by the database (foreign keys enabled per connection via the `PRAGMA` listener).

## Testing strategy

`backend/tests/test_api.py` contains **29 pytest tests** covering every router. Each test gets a fresh temp SQLite file (`tempfile.NamedTemporaryFile` → `create_app(f"sqlite:///{path}")` → `TestClient`, deleted afterwards), so tests are fully isolated and run against the seeded dataset with predictable counts. Coverage: health check; department list/create/duplicate-400; employee list/get/create/update/delete, 404, duplicate-email 400 and invalid-department 400; leave-request list, status filter, create, invalid-employee 400 and approve via PATCH; job-opening list/create/invalid-department 400; candidate list/create/invalid-opening 400 and stage update; review list/create/invalid-employee 400 and completion; and the dashboard aggregates (asserting exact seeded values, e.g. 5 active employees).

Run it with:

```bash
cd backend && .venv/bin/python -m pytest tests -q
```