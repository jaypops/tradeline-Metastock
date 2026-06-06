import { useState } from "react"

export function useDateValidation() {
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [dateError, setDateError] = useState<string | null>(null)

  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  const minDate = thirtyDaysAgo.toISOString().split("T")[0]
  const maxDate = today.toISOString().split("T")[0]

  const handleDateChange = (value: string): void => {
    setSelectedDate(value)
    setDateError(null)

    if (!value) return

    const picked = new Date(value)
    const now = new Date()
    const ago30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    if (picked > now) {
      setDateError("Cannot select a future date.")
    } else if (picked < ago30) {
      setDateError("Date must be within the last 30 days.")
    }
  }

  const resetDate = () => {
    setSelectedDate("")
    setDateError(null)
  }

  return {
    selectedDate,
    dateError,
    minDate,
    maxDate,
    handleDateChange,
    resetDate
  }
}
