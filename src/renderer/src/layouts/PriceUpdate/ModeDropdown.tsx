import * as React from "react"
import { RefreshCw, Database, ChevronDown } from "lucide-react"
import type { UpdateMode } from "./types"

interface ModeDropdownProps {
  updateMode: UpdateMode
  pendingCount: number
  isRunning: boolean
  isOpen: boolean
  onToggle: () => void
  onSelectMode: (mode: UpdateMode) => void
}

export function ModeDropdown({
  updateMode,
  pendingCount,
  isRunning,
  isOpen,
  onToggle,
  onSelectMode
}: ModeDropdownProps): React.JSX.Element {
  return (
    <div className="relative">
      <div className="flex items-center">
        <button
          onClick={() => onSelectMode(updateMode)}
          disabled={isRunning || (updateMode === "all" && pendingCount === 0)}
          className="flex items-center gap-2 px-4 h-8 rounded-l-lg text-xs font-semibold text-white bg-green-700 hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border-r border-green-600 border-opacity-30"
        >
          {updateMode === "single" ? (
            <RefreshCw size={12} className={isRunning ? "animate-spin" : ""} />
          ) : (
            <Database size={12} />
          )}
          {updateMode === "single" ? "Update now" : "Update all (30d)"}
          {updateMode === "all" && pendingCount > 0 && !isRunning && (
            <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={onToggle}
          disabled={isRunning}
          className="flex items-center justify-center w-7 h-8 rounded-r-lg text-white bg-green-700 hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronDown
            size={12}
            className={`transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-52 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden">
          <button
            onClick={() => onSelectMode("single")}
            className={`w-full px-4 py-3 text-left flex flex-col gap-0.5 hover:bg-gray-50 transition-colors ${
              updateMode === "single" ? "bg-green-50" : ""
            }`}
          >
            <span
              className={`text-xs font-semibold flex items-center gap-2 ${updateMode === "single" ? "text-green-700" : "text-gray-800"}`}
            >
              <RefreshCw size={11} />
              Update now
              {updateMode === "single" && (
                <span className="text-[10px] text-green-400 font-normal">✓ selected</span>
              )}
            </span>
            <span className="text-[10px] text-gray-400 pl-5">Fetches only the latest price</span>
          </button>

          <button
            onClick={() => onSelectMode("all")}
            disabled={pendingCount === 0}
            className={`w-full px-4 py-3 text-left flex flex-col gap-0.5 hover:bg-gray-50 transition-colors border-t border-gray-100 ${
              updateMode === "all" ? "bg-green-50" : ""
            } ${pendingCount === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span
              className={`text-xs font-semibold flex items-center gap-2 ${updateMode === "all" ? "text-green-700" : "text-gray-800"}`}
            >
              <Database size={11} />
              Update all (30d)
              {updateMode === "all" && (
                <span className="text-[10px] text-green-400 font-normal">✓ selected</span>
              )}
            </span>
            <span className="text-[10px] text-gray-400 pl-5">
              {pendingCount > 0
                ? `${pendingCount} pending day(s) — pick start date`
                : "No pending updates in last 30 days"}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
