import { useEffect, useState } from "react"
import { getDashboard, type Dashboard } from "./lib/api"
import DashboardWidget from "./components/DashboardWidget"
import Directory from "./components/Directory"
import Leave from "./components/Leave"
import Recruitment from "./components/Recruitment"
import Reviews from "./components/Reviews"

type View = "dashboard" | "directory" | "leave" | "recruitment" | "reviews"

const NAV: { id: View; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "directory", label: "Directory" },
  { id: "leave", label: "Leave" },
  { id: "recruitment", label: "Recruitment" },
  { id: "reviews", label: "Reviews" },
]

export default function App() {
  const [view, setView] = useState<View>(() => {
    const hash = window.location.hash.replace(/^#\/?/, "")
    const views: View[] = ["dashboard", "directory", "leave", "recruitment", "reviews"]
    return views.includes(hash as View) ? (hash as View) : "dashboard"
  })
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)

  const loadDashboard = () => {
    getDashboard().then(setDashboard).catch(console.error)
  }

  const go = (v: View) => {
    setView(v)
    window.location.hash = v
    if (v === "dashboard") loadDashboard()
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-md shadow-brand-500/25">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m6-1.13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm6-2a3 3 0 1 0-1.5-5.6" />
                </svg>
              </div>
              <div className="leading-tight">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  People<span className="text-brand-600">OS</span>
                </h1>
                <p className="hidden text-[11px] font-medium text-slate-400 sm:block">HR & People Platform</p>
              </div>
            </div>

            <nav className="flex items-center gap-1 rounded-xl bg-slate-100/70 p-1">
              {NAV.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => go(id)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 ${
                    view === id
                      ? "bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/70"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white shadow-sm ring-2 ring-white">
                RA
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        {view === "dashboard" && dashboard && <DashboardWidget data={dashboard} />}
        {view === "directory" && <Directory />}
        {view === "leave" && <Leave />}
        {view === "recruitment" && <Recruitment />}
        {view === "reviews" && <Reviews />}
      </main>
    </div>
  )
}