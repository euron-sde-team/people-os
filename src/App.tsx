import { useEffect, useState } from "react"
import { getDashboard, type Dashboard } from "./lib/api"
import DashboardWidget from "./components/DashboardWidget"
import Directory from "./components/Directory"
import Leave from "./components/Leave"
import Recruitment from "./components/Recruitment"
import Reviews from "./components/Reviews"

type View = "dashboard" | "directory" | "leave" | "recruitment" | "reviews"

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
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="w-8 h-8" />
            <h1 className="text-xl font-semibold">PeopleOS</h1>
          </div>
          <nav className="flex gap-1">
            {(["dashboard", "directory", "leave", "recruitment", "reviews"] as const).map((v) => (
              <button
                key={v}
                onClick={() => go(v)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  view === v
                    ? "bg-brand-100 text-brand-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {view === "dashboard" && dashboard && <DashboardWidget data={dashboard} />}
        {view === "directory" && <Directory />}
        {view === "leave" && <Leave />}
        {view === "recruitment" && <Recruitment />}
        {view === "reviews" && <Reviews />}
      </main>
    </div>
  )
}