import * as React from "react"
import LoginForm from "@renderer/layouts/LoginForm"
import { useMutation } from "convex/react"
import { api } from "../../../../convex/_generated/api"
import { LoginFormData } from "@renderer/types/login"
import CandlestickWatermark from "@renderer/layouts/CandlestickWatermark"
import { WifiOff, RefreshCw } from "lucide-react"

interface LoginProps {
  onLoginSuccess: (user: { id: string; email: string; name: string; expiryDate?: number }) => void
}

const SAVED_EMAIL_KEY = "tradeline_saved_email"

function Login({ onLoginSuccess }: LoginProps): React.JSX.Element {
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isNetworkError, setIsNetworkError] = React.useState(false)
  const loginMutation = useMutation(api.auth.login)

  const [savedEmail] = React.useState<string>(() => localStorage.getItem(SAVED_EMAIL_KEY) ?? "")

  const handleSubmit = async (data: LoginFormData): Promise<void> => {
    setIsLoading(true)
    setError(null)
    setIsNetworkError(false)

    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), 10000)
    )

    try {
      const result = await Promise.race([
        loginMutation({ email: data.email, password: data.password }),
        timeout
      ])

      if (result.success && result.user) {
        localStorage.setItem(SAVED_EMAIL_KEY, data.email)
        onLoginSuccess(result.user)
      } else {
        setError(
          result.error === "Account has expired"
            ? "Your account has expired. Please contact your administrator."
            : result.error === "Account is inactive"
              ? "Your account is inactive. Please contact your administrator."
              : result.error === "Account is not yet active"
                ? "Your account is not yet active."
                : "Invalid email or password."
        )
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : ""
      if (
        message === "timeout" ||
        message.includes("network") ||
        message.includes("fetch") ||
        message.includes("Failed to fetch") ||
        message.includes("NetworkError") ||
        message.includes("ECONNREFUSED")
      ) {
        setIsNetworkError(true)
      } else {
        setError("Something went wrong. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = (): void => {
    setIsNetworkError(false)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center relative overflow-hidden">
      <CandlestickWatermark />
      <div className="w-full max-w-lg relative z-10 px-6">
        <div className="text-center mb-8" style={{ paddingBottom: "20px" }}>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500">Sign in to Tradeline Updater</p>
        </div>

        {isNetworkError ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 flex flex-col items-center gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
              <WifiOff size={26} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">No connection</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                Could not reach the server. Check your internet connection and try again.
              </p>
            </div>
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 px-5 h-9 rounded-lg text-xs font-semibold text-white bg-green-700 hover:bg-green-800 transition-colors cursor-pointer"
            >
              <RefreshCw size={12} />
              Try again
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl p-8">
            <LoginForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              error={error}
              defaultEmail={savedEmail}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default Login
