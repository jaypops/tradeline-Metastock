import * as React from "react"
import type { Stock, StockUpdate, LogEntry } from "../../types/stocks"
import type { UseUpdateReturn } from "./types"
import { updateReducer } from "./updateReducer"
import { initialState } from "./updateConstants"
import { parseLog } from "./updateUtils"

export function useUpdate(): UseUpdateReturn {
  const [state, dispatch] = React.useReducer(updateReducer, initialState)

  const cancelUpdate = React.useCallback(async (): Promise<void> => {
    await window.api.cancelUpdate()
  }, [])

  const addLog = React.useCallback((entry: LogEntry) => {
    dispatch({ type: "UPDATE_FROM_MESSAGE", entry })
  }, [])

  React.useEffect(() => {
    const cleanup = window.api.onUpdateLog((raw: string) => {
      const entry = parseLog(raw)
      addLog(entry)
    })
    return cleanup
  }, [addLog])

  const handleUpdate = React.useCallback(
    async (stocks: Stock[]) => {
      dispatch({ type: "START_UPDATE" })
      try {
        const result = await window.api.runUpdate(stocks)

        if (result.success) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: "Update completed successfully",
            type: "success"
          })
          dispatch({ type: "COMPLETE_UPDATE" })
        } else {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: result.error || "Update failed",
            type: "error"
          })
          dispatch({ type: "FAIL_UPDATE" })
        }

        return result
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `Update failed: ${errorMessage}`,
          type: "error"
        })
        dispatch({ type: "FAIL_UPDATE" })
        return { success: false, error: errorMessage }
      }
    },
    [addLog]
  )

  const handleUpdateAll = React.useCallback(
    async (updates: StockUpdate[]) => {
      if (!updates || updates.length === 0) {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: "No updates to process",
          type: "warn"
        })
        return { success: false, error: "No updates to process" }
      }

      dispatch({ type: "START_UPDATE" })

      addLog({
        time: new Date().toLocaleTimeString(),
        message: `Starting batch update of ${updates.length} day(s)`,
        type: "info"
      })

      try {
        const result = await window.api.runUpdateAll(updates)

        // handle cancelled state
        if ("cancelled" in result && result.cancelled) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `Batch cancelled — ${result.successCount ?? 0} succeeded before stopping`,
            type: "warn"
          })
          dispatch({ type: "FAIL_UPDATE" })
          return result
        }

        if (result.success) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `Batch complete: ${result.successCount} succeeded, ${result.failCount} failed`,
            type: "success"
          })
          dispatch({ type: "COMPLETE_UPDATE" })
        } else {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: result.error || "Batch update failed",
            type: "error"
          })
          dispatch({ type: "FAIL_UPDATE" })
        }

        return result
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `Batch update failed: ${errorMessage}`,
          type: "error"
        })
        dispatch({ type: "FAIL_UPDATE" })
        return { success: false, error: errorMessage }
      }
    },
    [addLog]
  )

  const reset = React.useCallback(() => {
    dispatch({ type: "RESET" })
  }, [])

  return {
    state,
    handleUpdate,
    handleUpdateAll,
    reset,
    addLog,
    cancelUpdate
  }
}
