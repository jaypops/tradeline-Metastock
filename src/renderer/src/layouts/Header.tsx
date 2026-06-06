import * as React from "react"
import { LogOut, RefreshCw } from "lucide-react"

interface HeaderProps {
  onLogout: () => void
  isConnected?: boolean
  userName?: string
  daysLeft?: number
}

export default function Header({
  onLogout,
  isConnected = true,
  userName = "Admin",
  daysLeft = 48
}: HeaderProps): React.JSX.Element {
  const expiryColor =
    daysLeft > 30
      ? "bg-green-50 text-green-700"
      : daysLeft > 7
        ? "bg-amber-50 text-amber-700"
        : "bg-red-50 text-red-700"

  const expiryDot = daysLeft > 30 ? "bg-green-500" : daysLeft > 7 ? "bg-amber-500" : "bg-red-500"

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div>
          <p className="text-xl font-bold text-gray-900 ">Trendline</p>
          {/* <p className="text-[11px] text-gray-400 mt-0.5">Tradeline Desktop · NSE</p> */}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium ${
            isConnected ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
          }`}
        >
          {isConnected ? (
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
          ) : (
            <RefreshCw size={10} className="text-red-400 animate-spin" />
          )}
          {isConnected ? "API connected" : "Reconnecting..."}
        </div>

        <div className="flex items-center gap-2 pl-2 pr-3 py-1 border border-gray-200 rounded-full">
          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <span className="text-[10px] font-bold text-green-700">
              {userName.slice(0, 2).toUpperCase()}
            </span>
          </div>
          <span className="text-xs font-medium text-gray-700">{userName}</span>
          <div
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${expiryColor}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${expiryDot}`} />
            {daysLeft}d left
          </div>
        </div>

        <button
          onClick={onLogout}
          className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  )
}
