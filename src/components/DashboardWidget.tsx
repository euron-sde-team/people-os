import type { Dashboard } from "../lib/api"

interface Props {
  data: Dashboard | null
}

export default function DashboardWidget({ data }: Props) {
  if (!data) return <div className="text-gray-500">Loading dashboard…</div>

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-3xl font-semibold text-brand-600">{data.total_employees}</div>
        <div className="text-sm text-gray-600 mt-1">Active Employees</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-3xl font-semibold text-brand-600">{data.total_departments}</div>
        <div className="text-sm text-gray-600 mt-1">Departments</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-3xl font-semibold text-amber-600">{data.pending_leaves}</div>
        <div className="text-sm text-gray-600 mt-1">Pending Leave Requests</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-3xl font-semibold text-emerald-600">{data.active_openings}</div>
        <div className="text-sm text-gray-600 mt-1">Open Positions</div>
      </div>
    </div>
  )
}