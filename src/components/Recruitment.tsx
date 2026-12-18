import { useEffect, useState } from "react"
import { listJobOpenings, listCandidates, type JobOpening, type Candidate } from "../lib/api"

function openingPill(status: string) {
  if (status === "open") return "bg-emerald-50 text-emerald-700 ring-emerald-200/60"
  if (status === "closed") return "bg-slate-100 text-slate-600 ring-slate-200/60"
  return "bg-amber-50 text-amber-700 ring-amber-200/60"
}

function stagePill(stage: string) {
  if (stage === "hired") return "bg-emerald-50 text-emerald-700 ring-emerald-200/60"
  if (stage === "rejected") return "bg-red-50 text-red-700 ring-red-200/60"
  return "bg-brand-50 text-brand-700 ring-brand-200/60"
}

const AVATAR_COLORS = [
  "bg-brand-100 text-brand-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
]

export default function Recruitment() {
  const [openings, setOpenings] = useState<JobOpening[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])

  useEffect(() => {
    Promise.all([listJobOpenings(), listCandidates()])
      .then(([o, c]) => {
        setOpenings(o)
        setCandidates(c)
      })
      .catch(console.error)
  }, [])

  return (
    <div className="animate-fade-up space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Recruitment</h2>
        <p className="mt-1 text-sm text-slate-500">Track open roles and the candidate pipeline.</p>
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-900">Open Positions</h3>
          {openings.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 tabular-nums">
              {openings.length}
            </span>
          )}
        </div>
        {openings.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 py-12 text-center text-sm text-slate-400">
            No open positions.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {openings.map((open) => (
              <div
                key={open.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </div>
                  <div className="font-semibold text-slate-900">{open.title}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${openingPill(open.status)}`}>
                  {open.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-900">Candidates</h3>
          {candidates.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 tabular-nums">
              {candidates.length}
            </span>
          )}
        </div>
        {candidates.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 py-12 text-center text-sm text-slate-400">
            No candidates.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {candidates.map((cand, i) => (
              <div
                key={cand.id}
                className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                    {cand.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-900">{cand.name}</div>
                    <div className="truncate text-xs text-slate-400">{cand.email}</div>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${stagePill(cand.stage)}`}>
                    {cand.stage}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}