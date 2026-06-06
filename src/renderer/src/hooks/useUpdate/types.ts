import type { UpdateState, LogEntry, Stock, StockUpdate } from "../../types/stocks"

export interface UseUpdateReturn {
  state: UpdateState
  handleUpdate: (stocks: Stock[]) => Promise<{ success: boolean; error?: string }>
  handleUpdateAll: (
    updates: StockUpdate[]
  ) => Promise<{ success: boolean; successCount?: number; failCount?: number; error?: string }>
  reset: () => void
  addLog: (entry: LogEntry) => void
  cancelUpdate: () => Promise<void>
}
