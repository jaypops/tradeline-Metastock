import * as React from "react"
import type { LogEntry } from "../../types/stocks"
import { logColors } from "./types"

interface LogViewerProps {
  logs: LogEntry[]
}

export function LogViewer({ logs }: LogViewerProps): React.JSX.Element {
  const logBoxRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div
      ref={logBoxRef}
      className="bg-gray-50 border border-gray-100 rounded-lg p-3 font-mono text-[11px] text-gray-500 min-h-40 max-h-40 overflow-y-auto leading-relaxed"
      style={{ marginTop: 14 }}
    >
      {logs.length === 0 ? (
        <div className="flex gap-2">
          <span className="text-gray-300">--:--:--</span>
          <span className="text-green-500">Waiting for trigger...</span>
        </div>
      ) : (
        logs.map((log, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-gray-300 shrink-0">{log.time}</span>
            <span className={logColors[log.type]}>{log.message}</span>
          </div>
        ))
      )}
    </div>
  )
}
