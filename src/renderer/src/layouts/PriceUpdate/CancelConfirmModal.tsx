import * as React from "react"
interface CancelConfirmModalProps {
  onConfirm: () => void
  onCancel: () => void
}

export function CancelConfirmModal({
  onConfirm,
  onCancel
}: CancelConfirmModalProps): React.JSX.Element {
  return (
    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-xl z-30 flex items-center justify-center p-6">
      <div className="w-full max-w-xs bg-white border border-gray-200 rounded-xl shadow-lg p-5 text-center">
        <p className="text-sm font-semibold text-gray-900 mb-1!">Cancel update?</p>
        <p className="text-[11px] text-gray-400 mb-5!">
          The current day being processed will finish, then the automation will stop. You can resume
          later.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 h-8 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Keep going
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-8 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Yes, cancel
          </button>
        </div>
      </div>
    </div>
  )
}
