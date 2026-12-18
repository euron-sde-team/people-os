import { useEffect, useState } from "react"
import { listLeaveRequests, type LeaveRequest } from "../lib/api"

export default function Leave() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])

  useEffect(() => {
    listLeaveRequests().then(setRequests).catch(console.error)
  }, [])

  if (requests.length === 0) {
    return <div className="text-gray-500">No leave requests found.</div>
  }

  return (
    <div className="space-y-3">
      {requests.map((req) => (
        <div key={req.id} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="font-medium capitalize">{req.leave_type} leave</div>
              <div className="text-sm text-gray-600 mt-1">
                {new Date(req.start_date).toLocaleDateString()} — {new Date(req.end_date).toLocaleDateString()}
              </div>
              {req.reason && <div className="text-sm text-gray-500 mt-1 italic">{req.reason}</div>}
            </div>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              req.status === "approved" ? "bg-emerald-100 text-emerald-800" :
              req.status === "rejected" ? "bg-red-100 text-red-800" :
              "bg-amber-100 text-amber-800"
            }`}>
              {req.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}