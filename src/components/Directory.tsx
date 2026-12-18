import { useEffect, useState } from "react"
import { listEmployees, type Employee } from "../lib/api"

export default function Directory() {
  const [employees, setEmployees] = useState<Employee[]>([])

  useEffect(() => {
    listEmployees().then(setEmployees).catch(console.error)
  }, [])

  if (employees.length === 0) {
    return <div className="text-gray-500">No employees found.</div>
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {employees.map((emp) => (
        <div key={emp.id} className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="font-semibold text-lg">{emp.name}</div>
          <div className="text-sm text-gray-600 mt-1">{emp.job_title}</div>
          <div className="text-xs text-gray-500 mt-2">{emp.email}</div>
          <div className="mt-3">
            <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
              emp.status === "active" ? "bg-emerald-100 text-emerald-800" :
              emp.status === "on_leave" ? "bg-amber-100 text-amber-800" :
              "bg-gray-100 text-gray-800"
            }`}>
              {emp.status.replace("_", " ")}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}