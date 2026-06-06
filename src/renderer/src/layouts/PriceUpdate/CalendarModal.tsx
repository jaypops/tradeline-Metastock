import * as React from "react"
import { Calendar } from "lucide-react"

interface CalendarModalProps {
  selectedDate: string
  dateError: string | null
  minDate: string
  maxDate: string
  onDateChange: (value: string) => void
  onConfirm: () => void
  onCancel: () => void
}

export function CalendarModal({
  selectedDate,
  dateError,
  minDate,
  maxDate,
  onDateChange,
  onConfirm,
  onCancel
}: CalendarModalProps): React.JSX.Element {
  return (
    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-xl z-30 flex items-center justify-center p-6">
      <div className="w-full max-w-xs bg-white border border-gray-200 rounded-xl shadow-lg p-5">
        <div className="flex items-center gap-2 mb-2!">
          <Calendar size={16} className="text-green-700" />
          <p className="text-sm font-semibold text-gray-900">Select start date</p>
        </div>
        <p className="text-[11px] text-gray-400 mb-4!">
          Updates will be imported from this date up to today. Only dates within the last 30 days
          are allowed.
        </p>

        <div className="flex flex-col gap-1.5 mb-4!">
          <label className="text-xs font-medium text-gray-600">Start from</label>
          <input
            type="date"
            value={selectedDate}
            min={minDate}
            max={maxDate}
            onChange={(e) => onDateChange(e.target.value)}
            className={`w-full h-9 px-3 border rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
              dateError ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {dateError && <p className="text-[11px] text-red-600">{dateError}</p>}
        </div>

        {selectedDate && !dateError && (
          <div className="bg-green-50 border border-green-100 rounded-lg px-3 py-2 text-[11px] text-green-700 mb-4!">
            Will import all prices from{" "}
            <span className="font-semibold">
              {new Date(selectedDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
            </span>{" "}
            to today
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 h-8 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!selectedDate || !!dateError}
            className="flex-1 h-8 rounded-lg bg-green-700 hover:bg-green-800 text-white text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Start update
          </button>
        </div>
      </div>
    </div>
  )
}
