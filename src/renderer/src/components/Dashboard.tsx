import * as React from "react"
import Stats from "@renderer/layouts/Stats"
import Header from "../layouts/Header"
import PriceUpdate from "@renderer/layouts/PriceUpdate/index"
import RecentUpdates from "@renderer/layouts/RecentUpdates"
import { useStocks } from "@renderer/hooks/useStocks"
import { useUpdate } from "@renderer/hooks/useUpdate/index"
import { WifiOff, RefreshCw } from "lucide-react"

interface DashboardProps {
  user: {
    id: string
    email: string
    name: string
    expiryDate?: number
  }
  onLogout: () => void
}

function Dashboard({ user, onLogout }: DashboardProps): React.JSX.Element {
  const { latest, history, all, isLoading, error, refreshLastImported } = useStocks()
  const { state, handleUpdate, handleUpdateAll, reset, cancelUpdate } = useUpdate()
  const [retryKey, setRetryKey] = React.useState(0)

  const daysLeft = user.expiryDate
    ? Math.max(0, Math.ceil((user.expiryDate - Date.now()) / (1000 * 60 * 60 * 24)))
    : 999

  const onUpdate = async (): Promise<void> => {
    if (!latest?.stocks) return
    await handleUpdate(latest.stocks)
  }

  const onUpdateAll = async (fromDate?: number): Promise<void> => {
    const updatesToProcess = fromDate ? all.filter((u) => u.createdAt >= fromDate) : all

    if (!updatesToProcess || updatesToProcess.length === 0) return
    await handleUpdateAll(updatesToProcess)
    await refreshLastImported()
  }

  const onCancel = (): void => {
    cancelUpdate()
  }

  const handleRetry = (): void => {
    setRetryKey((prev) => prev + 1)
    refreshLastImported()
  }

  const lastUpdate = latest
    ? `${new Date(latest.publishDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      })} - ${new Date(latest.publishDate).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      })}`
    : "No updates yet"

  const loadingContent = (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-400">Connecting to Convex...</p>
    </div>
  )

  const errorContent = (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
        <WifiOff size={22} className="text-red-400" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-800">Connection failed</p>
        <p className="text-xs text-gray-400 mt-1">
          Could not reach the server. Check your internet connection.
        </p>
      </div>
      <button
        onClick={handleRetry}
        className="flex items-center gap-2 px-4 h-8 rounded-lg text-xs font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors cursor-pointer"
      >
        <RefreshCw size={12} />
        Try again
      </button>
    </div>
  )

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header onLogout={onLogout} isConnected={!error} userName={user.name} daysLeft={daysLeft} />

      <main className="flex-1 px-6 py-5" key={retryKey}>
        {isLoading ? (
          loadingContent
        ) : error ? (
          errorContent
        ) : (
          <>
            <Stats
              lastUpdate={lastUpdate}
              stocksLoaded={latest?.stocksCount ?? 0}
              totalSessions={history.length}
              lastStatus={
                state.isDone
                  ? "Success"
                  : state.progressLabel === "Failed"
                    ? "Failed"
                    : (history[0]?.status ?? "Success")
              }
            />

            <div
              className="grid grid-cols-2 gap-4"
              style={{ marginTop: "20px", paddingBottom: "20px" }}
            >
              <PriceUpdate
                onUpdate={onUpdate}
                onUpdateAll={onUpdateAll}
                onCancel={onCancel}
                onReset={reset}
                isRunning={state.isRunning}
                isDone={state.isDone}
                progress={state.progress}
                progressLabel={state.progressLabel}
                logs={state.logs}
                csvLines={state.csvLines}
                pendingCount={all.length}
              />
              <RecentUpdates records={history} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default Dashboard
