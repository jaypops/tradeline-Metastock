import * as React from "react"
import { CheckCircle, X } from "lucide-react"
import type { PriceUpdateProps } from "../../types/stocks"
import type { UpdateMode } from "./types"
import { CalendarModal } from "./CalendarModal"
import { CancelConfirmModal } from "./CancelConfirmModal"
import { ModeDropdown } from "./ModeDropdown"
import { LogViewer } from "./LogViewer"
import { CSVPreview } from "./CSVPreview"
import { ProgressBar } from "./ProgressBar"
import { useDateValidation } from "../../hooks/useDateValidation"
import { useCountdown } from "../../hooks/useCountdown"

function PriceUpdate({
  onUpdate,
  onUpdateAll,
  onReset,
  onCancel,
  isRunning = false,
  isDone = false,
  progress = 0,
  progressLabel = "Ready",
  logs = [],
  csvLines = [],
  lastRun,
  pendingCount = 0
}: PriceUpdateProps): React.JSX.Element {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false)
  const [updateMode, setUpdateMode] = React.useState<UpdateMode>("single")
  const [showCalendar, setShowCalendar] = React.useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = React.useState(false)

  const { selectedDate, dateError, minDate, maxDate, handleDateChange, resetDate } =
    useDateValidation()
  const countdown = useCountdown(isDone, onReset)

  const handleCalendarConfirm = (): void => {
    if (!selectedDate || dateError) return
    const fromTimestamp = new Date(selectedDate).getTime()
    setShowCalendar(false)
    resetDate()
    onUpdateAll?.(fromTimestamp)
  }

  const handleCalendarCancel = (): void => {
    setShowCalendar(false)
    resetDate()
  }

  const handleCancelConfirm = (): void => {
    setShowCancelConfirm(false)
    onCancel?.()
  }

  const triggerUpdate = (mode: UpdateMode): void => {
    setIsDropdownOpen(false)
    setUpdateMode(mode)
    if (mode === "single") {
      onUpdate()
    } else if (onUpdateAll) {
      setShowCalendar(true)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 w-full relative">
      {showCalendar && (
        <CalendarModal
          selectedDate={selectedDate}
          dateError={dateError}
          minDate={minDate}
          maxDate={maxDate}
          onDateChange={handleDateChange}
          onConfirm={handleCalendarConfirm}
          onCancel={handleCalendarCancel}
        />
      )}

      {showCancelConfirm && (
        <CancelConfirmModal
          onConfirm={handleCancelConfirm}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4 gap-x-6">
        <div>
          <p className="text-sm font-semibold text-gray-900">Run price update</p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {isDone && lastRun
              ? `Last run: ${lastRun}`
              : updateMode === "all"
                ? pendingCount > 0
                  ? `${pendingCount} pending day(s) within last 30 days`
                  : "No pending updates in last 30 days"
                : "Fetch from API → format CSV → automate DownLoader"}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isRunning && onCancel && (
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
            >
              <X size={11} />
              Cancel
            </button>
          )}

          {!isDone ? (
            <ModeDropdown
              updateMode={updateMode}
              pendingCount={pendingCount}
              isRunning={isRunning}
              isOpen={isDropdownOpen}
              onToggle={() => setIsDropdownOpen((prev) => !prev)}
              onSelectMode={triggerUpdate}
            />
          ) : (
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-4 h-8 rounded-lg text-xs font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors cursor-pointer"
            >
              <CheckCircle size={12} />
              {countdown !== null ? `Resetting in ${countdown}s` : "Done"}
            </button>
          )}
        </div>
      </div>

      <ProgressBar progress={progress} progressLabel={progressLabel} isDone={isDone} />
      <LogViewer logs={logs} />
      <CSVPreview csvLines={csvLines} />
    </div>
  )
}

export default PriceUpdate
