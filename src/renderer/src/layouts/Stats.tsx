import * as React from "react"

interface StatsProps {
  lastUpdate?: string
  stocksLoaded?: number
  totalSessions?: number
  lastStatus?: "Success" | "Partial" | "Failed"
}

function Stats({
  lastUpdate = "Dec 23, 2025 - 12:47 PM",
  stocksLoaded = 16,
  totalSessions = 84,
  lastStatus = "Success"
}: StatsProps): React.JSX.Element {
  const statusStyles = {
    Success: "bg-green-50 text-green-700",
    Partial: "bg-amber-50 text-amber-700",
    Failed: "bg-red-50 text-red-700"
  }

  const statusDot = {
    Success: "bg-green-500",
    Partial: "bg-amber-500",
    Failed: "bg-red-500"
  }

  const datePart = lastUpdate.split(" - ")[0]
  const timePart = lastUpdate.split(" - ")[1]

  return (
    <div className="grid grid-cols-4 gap-3">
      <div className="border border-gray-200 bg-white flex flex-col gap-1.5 px-5 py-4 rounded-xl">
        <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest">
          Last update
        </p>
        <h2 className="text-xl font-bold text-gray-900 leading-tight" style={{ fontWeight: 700 }}>
          {datePart}
        </h2>
        <p className="text-[11px] text-gray-400">{timePart}</p>
      </div>

      <div className="border border-gray-200 bg-white flex flex-col gap-1.5 px-5 py-4 rounded-xl">
        <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest">
          Stocks loaded
        </p>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight" style={{ fontWeight: 700 }}>
          {stocksLoaded}
        </h2>
        <p className="text-[11px] text-gray-400">from latest record</p>
      </div>

      <div className="border border-gray-200 bg-white flex flex-col gap-1.5 px-5 py-4 rounded-xl">
        <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest">
          Total sessions
        </p>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight" style={{ fontWeight: 700 }}>
          {totalSessions}
        </h2>
        <p className="text-[11px] text-gray-400">all time</p>
      </div>

      <div className="border border-gray-200 bg-white flex flex-col gap-1.5 px-5 py-4 rounded-xl">
        <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest">
          Last status
        </p>
        <div className="mt-1">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusStyles[lastStatus]}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[lastStatus]}`} />
            {lastStatus}
          </span>
        </div>
        <p className="text-[11px] text-gray-400">latest session</p>
      </div>
    </div>
  )
}

export default Stats
