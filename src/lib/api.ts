const BASE = "/api"

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText)
    throw new Error(`${res.status}: ${msg}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export function get<T>(path: string): Promise<T> {
  return req<T>("GET", path)
}

export function post<T>(path: string, body: unknown): Promise<T> {
  return req<T>("POST", path, body)
}

export function patch<T>(path: string, body: unknown): Promise<T> {
  return req<T>("PATCH", path, body)
}

export function del(path: string): Promise<void> {
  return req<void>("DELETE", path)
}

/* ✅ Dashboard */
export interface Dashboard {
  total_employees: number
  total_departments: number
  pending_leaves: number
  active_openings: number
}
export function getDashboard(): Promise<Dashboard> {
  return get<Dashboard>("/dashboard")
}

/* ✅ Departments */
export interface Department {
  id: number; name: string; created_at: string
}
export function listDepartments(): Promise<Department[]> {
  return get<Department[]>("/departments")
}

/* ✅ Employees */
export interface Employee {
  id: number; email: string; name: string; department_id: number
  job_title: string; salary: number; hire_date: string; status: string
  created_at: string
}
export function listEmployees(): Promise<Employee[]> {
  return get<Employee[]>("/employees")
}

/* ✅ Leave */
export interface LeaveRequest {
  id: number; employee_id: number; leave_type: string
  start_date: string; end_date: string; status: string; reason: string | null
  created_at: string
}
export function listLeaveRequests(): Promise<LeaveRequest[]> {
  return get<LeaveRequest[]>("/leave-requests")
}

/* ✅ Job openings */
export interface JobOpening {
  id: number; title: string; department_id: number; status: string; created_at: string
}
export function listJobOpenings(): Promise<JobOpening[]> {
  return get<JobOpening[]>("/job-openings")
}

/* ✅ Candidates */
export interface Candidate {
  id: number; job_opening_id: number; name: string; email: string
  stage: string; resume_url: string | null; notes: string | null; created_at: string
}
export function listCandidates(): Promise<Candidate[]> {
  return get<Candidate[]>("/candidates")
}

/* ✅ Reviews */
export interface Review {
  id: number; employee_id: number; cycle: string; status: string
  rating: number | null; feedback: string | null; created_at: string
}
export function listReviews(): Promise<Review[]> {
  return get<Review[]>("/reviews")
}