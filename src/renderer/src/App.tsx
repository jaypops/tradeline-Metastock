import * as React from "react"
import Dashboard from "./components/Dashboard"
import Login from "./components/Login"

interface User {
  id: string
  email: string
  name: string
  expiryDate?: number
}

function App(): React.JSX.Element {
  const [user, setUser] = React.useState<User | null>(null)

  const handleLoginSuccess = (loggedInUser: User): void => {
    setUser(loggedInUser)
  }

  const handleLogout = (): void => {
    setUser(null)
  }

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  return <Dashboard user={user} onLogout={handleLogout} />
}

export default App
