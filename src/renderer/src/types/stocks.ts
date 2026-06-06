export interface Stock {
  symbol: string
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface StockUpdate {
  id: string
  publishDate: string
  stocks: Stock[]
  stocksCount: number
  createdAt: number
}

export interface StockHistoryRecord {
  id: string
  publishDate: string
  stocksCount: number
  createdAt: number
}

export type UpdateStatus = "Success" | "Partial" | "Failed"

export interface UpdateRecord {
  id: string
  date: string
  time: string
  stocks: number
  status: UpdateStatus
}

export interface LogEntry {
  time: string
  message: string
  type: "info" | "success" | "error" | "warn"
}

export interface UpdateState {
  isRunning: boolean
  isDone: boolean
  progress: number
  progressLabel: string
  logs: LogEntry[]
  csvLines: string[]
}

export type UpdateAction =
  | { type: "START_UPDATE" }
  | { type: "UPDATE_PROGRESS"; progress: number; label: string }
  | { type: "ADD_LOG"; entry: LogEntry }
  | { type: "SET_CSV_LINES"; lines: string[] }
  | { type: "UPDATE_FROM_MESSAGE"; entry: LogEntry }
  | { type: "COMPLETE_UPDATE" }
  | { type: "FAIL_UPDATE" }
  | { type: "RESET" }

export interface PriceUpdateProps {
  onUpdate: () => void
  onUpdateAll?: (fromDate?: number) => void
  onReset?: () => void
  onCancel?: () => void
  isRunning?: boolean
  isDone?: boolean
  progress?: number
  progressLabel?: string
  logs?: LogEntry[]
  csvLines?: string[]
  lastRun?: string
  pendingCount?: number
}
