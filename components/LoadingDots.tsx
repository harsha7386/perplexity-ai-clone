'use client'

export function LoadingDots() {
  return (
    <div className="flex space-x-1 loading-dots">
      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
    </div>
  )
}