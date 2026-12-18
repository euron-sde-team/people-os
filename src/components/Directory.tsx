import { useEffect, useState } from "react"
import { listEmployees, type Employee } from "../lib/api"

const AVATAR_COLORS = [
  "bg-brand-100 text-brand-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
]

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function statusPill(status: string) {
  if (status === "active") return "bg-emerald-50 text-emerald-700 ring-emerald-200/60"
  if (status === "on_leave") return "bg-amber-50 text-amber-700 ring-amber-200/60"
  return "bg-slate-100 text-slate-600 ring-slate-200/60"
}

export default function Directory() {
  const [employees, setEmployees] = useState<Employee[]>([])

  useEffect(() => {
    listEmployees().then(setEmployees).catch(console.error)
  }, [])

  if (employees.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 py-20 text-center animate-fade-up">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-slate-600">No employees found</p>
        <p className="mt-1 text-xs text-slate-400">Add employees to see them here.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Employee Directory</h2>
          <p className="mt-1 text-sm text-slate-500">{employees.length} people across your organization.</p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200/60">
          {employees.length} active profiles
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {employees.map((emp, i) => (
          <div
            key={emp.id}
            className="group rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                {initials(emp.name)}
              </div>
              <div className="min-w-0">
                <div className="truncate font-semibold text-slate-900">{emp.name}</div>
                <div className="truncate text-sm text-slate-500">{emp.job_title}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="truncate text-xs text-slate-400">{emp.email}</span>
              <span className={`ml-2 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${statusPill(emp.status)}`}>
                {emp.status.replace("_", " ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}