import { useEffect, useState } from "react"
import { listReviews, type Review } from "../lib/api"

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    listReviews().then(setReviews).catch(console.error)
  }, [])

  if (reviews.length === 0) {
    return <div className="text-gray-500">No reviews found.</div>
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {reviews.map((review) => (
        <div key={review.id} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="font-medium">{review.cycle}</div>
              {review.rating && (
                <div className="text-sm text-gray-600 mt-1">
                  Rating: <span className="font-semibold">{review.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              review.status === "completed" ? "bg-emerald-100 text-emerald-800" :
              review.status === "active" ? "bg-blue-100 text-blue-800" :
              "bg-gray-100 text-gray-800"
            }`}>
              {review.status}
            </span>
          </div>
          {review.feedback && (
            <div className="text-sm text-gray-500 mt-2 italic">{review.feedback}</div>
          )}
        </div>
      ))}
    </div>
  )
}