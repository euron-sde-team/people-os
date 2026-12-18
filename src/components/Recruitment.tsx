import { useEffect, useState } from "react"
import { listJobOpenings, listCandidates, type JobOpening, type Candidate } from "../lib/api"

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
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-3">Open Positions</h2>
        {openings.length === 0 ? (
          <div className="text-gray-500">No open positions.</div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {openings.map((open) => (
              <div key={open.id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="font-medium">{open.title}</div>
                <div className="text-sm text-gray-600 mt-1 capitalize">{open.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Candidates</h2>
        {candidates.length === 0 ? (
          <div className="text-gray-500">No candidates.</div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {candidates.map((cand) => (
              <div key={cand.id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="font-medium">{cand.name}</div>
                <div className="text-sm text-gray-600 mt-1">{cand.email}</div>
                <div className="mt-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    cand.stage === "hired" ? "bg-emerald-100 text-emerald-800" :
                    cand.stage === "rejected" ? "bg-red-100 text-red-800" :
                    "bg-blue-100 text-blue-800"
                  }`}>
                    {cand.stage}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}