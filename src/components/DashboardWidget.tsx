import type { ReactElement } from "react"
import type { Dashboard } from "../lib/api"

interface Props {
  data: Dashboard | null
}

const statIcons: Record<string, ReactElement> = {
  employees: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm6-2a3 3 0 1 0-1.5-5.6" />
    </svg>
  ),
  departments: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1m4 0h1M9 13h1m4 0h1M9 17h1m4 0h1" />
    </svg>
  ),
  leaves: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  ),
  openings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.25A9 9 0 1 1 10.75 3 6 6 0 0 0 21 13.25Z" />
    </svg>
  ),
}

export default function DashboardWidget({ data }: Props) {
  if (!data) {
    return (
      <div className="flex items-center justify-center py-24 text-sm text-slate-500">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        <span className="ml-3">Loading dashboard…</span>
      </div>
    )
  }

  const stats = [
    { key: "employees", value: data.total_employees, label: "Active Employees", accent: "text-brand-600", chip: "bg-brand-50 text-brand-600" },
    { key: "departments", value: data.total_departments, label: "Departments", accent: "text-violet-600", chip: "bg-violet-50 text-violet-600" },
    { key: "leaves", value: data.pending_leaves, label: "Pending Leave Requests", accent: "text-amber-600", chip: "bg-amber-50 text-amber-600" },
    { key: "openings", value: data.active_openings, label: "Open Positions", accent: "text-emerald-600", chip: "bg-emerald-50 text-emerald-600" },
  ]

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Overview</h2>
        <p className="mt-1 text-sm text-slate-500">A live snapshot of your organization's people operations.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map(({ key, value, label, accent, chip }, i) => (
          <div
            key={key}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-500/70 to-violet-500/70 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
            <div className="flex items-start justify-between">
              <div>
                <div className={`text-4xl font-bold tracking-tight tabular-nums ${accent}`}>{value}</div>
                <div className="mt-2 text-sm font-medium text-slate-500">{label}</div>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${chip}`}>
                {statIcons[key]}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}