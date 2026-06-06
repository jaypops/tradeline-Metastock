import { useState, useEffect } from "react"

export function useCountdown(isDone: boolean, onReset?: () => void) {
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    if (!isDone) {
      setCountdown(null)
      return
    }
    setCountdown(3)
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval)
          onReset?.()
          return null
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isDone, onReset])

  return countdown
}
