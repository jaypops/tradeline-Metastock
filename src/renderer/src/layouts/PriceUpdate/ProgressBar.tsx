import * as React from "react"

interface ProgressBarProps {
  progress: number
  progressLabel: string
  isDone: boolean
}

export function ProgressBar({
  progress,
  progressLabel,
  isDone
}: ProgressBarProps): React.JSX.Element {
  return (
    <>
      <div className="flex justify-between py-1.5">
        <span className="text-[11px] text-gray-500">{progressLabel}</span>
        <span className="text-[11px] text-gray-500">{progress}%</span>
      </div>
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isDone ? "bg-green-500" : "bg-green-700"
          }`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </>
  )
}
