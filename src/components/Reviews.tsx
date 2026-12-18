import { useEffect, useState } from "react"
import { listReviews, type Review } from "../lib/api"

function statusPill(status: string) {
  if (status === "completed") return "bg-emerald-50 text-emerald-700 ring-emerald-200/60"
  if (status === "active") return "bg-brand-50 text-brand-700 ring-brand-200/60"
  return "bg-slate-100 text-slate-600 ring-slate-200/60"
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg
          key={s}
          viewBox="0 0 20 20"
          fill={s <= Math.round(rating) ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          className={`h-4 w-4 ${s <= Math.round(rating) ? "" : "text-slate-200"}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5Z" />
        </svg>
      ))}
      <span className="ml-1.5 text-sm font-bold text-slate-900 tabular-nums">{rating.toFixed(1)}</span>
    </div>
  )
}

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    listReviews().then(setReviews).catch(console.error)
  }, [])

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 py-20 text-center animate-fade-up">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.5 3.5 8.9 8.8l-5.9.9 4.3 4.1-1 5.8 5.2-2.7 5.2 2.7-1-5.8 4.3-4.1-5.9-.9L12.5 3.5Z" />
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-slate-600">No reviews found</p>
        <p className="mt-1 text-xs text-slate-400">Performance review cycles will show up here.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Performance Reviews</h2>
        <p className="mt-1 text-sm text-slate-500">Review cycles, ratings and feedback.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review, i) => (
          <div
            key={review.id}
            className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${statusPill(review.status)}`}>
                {review.status}
              </span>
            </div>
            <div className="mt-4 font-semibold text-slate-900">{review.cycle}</div>
            {review.rating != null && (
              <div className="mt-2">
                <Stars rating={review.rating} />
              </div>
            )}
            {review.feedback && (
              <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm italic leading-relaxed text-slate-500 ring-1 ring-slate-100">
                “{review.feedback}”
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}