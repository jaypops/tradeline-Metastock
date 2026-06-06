import * as React from "react"

type UpdateStatus = "Success" | "Partial" | "Failed"

interface UpdateRecord {
  id: string
  date: string
  time: string
  stocks: number
  status: UpdateStatus
}

interface RecentUpdatesProps {
  records?: UpdateRecord[]
}

const statusStyles: Record<UpdateStatus, string> = {
  Success: "bg-green-50 text-green-700",
  Partial: "bg-amber-50 text-amber-700",
  Failed: "bg-red-50 text-red-700"
}

const statusDot: Record<UpdateStatus, string> = {
  Success: "bg-green-500",
  Partial: "bg-amber-500",
  Failed: "bg-red-500"
}

function RecentUpdates({ records = [] }: RecentUpdatesProps): React.JSX.Element {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden w-full flex flex-col">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 shrink-0">
        <p className="text-sm font-semibold text-gray-900">Recent updates</p>
        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-green-50 text-green-700">
          Last {records.length}
        </span>
      </div>

      <div className="overflow-auto max-h-52">
        <table className="w-full text-left border-collapse min-w-125">
          <thead className="sticky top-0 bg-gray-50 z-10">
            <tr>
              <th className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-2.5">
                Date
              </th>
              <th className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-2.5">
                Time
              </th>
              <th className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-2.5">
                Stocks
              </th>
              <th className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-2.5">
                Status
              </th>
              <th className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-2.5">
                Update ID
              </th>
            </tr>
          </thead>
          <tbody>
            {records.map((record, i) => (
              <tr
                key={record.id}
                className={`border-t border-gray-50 hover:bg-gray-50 transition-colors ${
                  i === 0 ? "bg-green-50/30" : ""
                }`}
              >
                <td className="px-5 py-3 text-xs font-medium text-gray-800 whitespace-nowrap">
                  {record.date}
                </td>
                <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">{record.time}</td>
                <td className="px-5 py-3 text-xs text-gray-800 font-medium whitespace-nowrap">
                  {record.stocks}
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${statusStyles[record.status]}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[record.status]}`}
                    />
                    {record.status}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono text-[10px] text-gray-400 whitespace-nowrap">
                  {record.id.slice(0, 8)}...
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {records.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-medium text-gray-400">No updates yet</p>
            <p className="text-[11px] text-gray-300 mt-1">
              Run your first price update to see history here
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RecentUpdates
