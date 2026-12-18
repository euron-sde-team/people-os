import { useEffect, useState } from "react"
import { listLeaveRequests, type LeaveRequest } from "../lib/api"

function statusPill(status: string) {
  if (status === "approved") return "bg-emerald-50 text-emerald-700 ring-emerald-200/60"
  if (status === "rejected") return "bg-red-50 text-red-700 ring-red-200/60"
  return "bg-amber-50 text-amber-700 ring-amber-200/60"
}

function statusDot(status: string) {
  if (status === "approved") return "bg-emerald-500"
  if (status === "rejected") return "bg-red-500"
  return "bg-amber-500"
}

export default function Leave() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])

  useEffect(() => {
    listLeaveRequests().then(setRequests).catch(console.error)
  }, [])

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 py-20 text-center animate-fade-up">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-slate-600">No leave requests found</p>
        <p className="mt-1 text-xs text-slate-400">Requests submitted by employees will appear here.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Leave Requests</h2>
          <p className="mt-1 text-sm text-slate-500">Review and track time-off requests.</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/60">
          {requests.filter((r) => r.status === "pending").length} pending
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[var(--shadow-card)]">
        <ul className="divide-y divide-slate-100">
          {requests.map((req, i) => (
            <li
              key={req.id}
              className="flex items-center gap-4 px-5 py-4 transition-colors duration-200 hover:bg-brand-50/40"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDot(req.status)}`} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold capitalize text-slate-900">{req.leave_type} leave</div>
                <div className="mt-0.5 text-sm text-slate-500 tabular-nums">
                  {new Date(req.start_date).toLocaleDateString()} — {new Date(req.end_date).toLocaleDateString()}
                </div>
                {req.reason && <div className="mt-1 truncate text-xs italic text-slate-400">{req.reason}</div>}
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${statusPill(req.status)}`}>
                {req.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}