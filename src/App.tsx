import { useState } from "react"
import "./App.css"
import { QuizSession } from "./features/review/QuizSession"
import type { SessionRequest } from "./features/review/QuizSession"
import { Dashboard } from "./screens/Dashboard"
import { Reference } from "./screens/Reference"

type View = "dashboard" | "session" | "reference"

export const App = () => {
  const [view, setView] = useState<View>("dashboard")
  const [request, setRequest] = useState<SessionRequest | null>(null)
  // Bumped on retry to remount QuizSession so it rebuilds a fresh session.
  const [attempt, setAttempt] = useState(0)

  const startSession = (next: SessionRequest) => {
    setRequest(next)
    setAttempt(a => a + 1)
    setView("session")
  }

  return (
    <div className="app">
      <header className="app-header">
        <button
          type="button"
          className="app-title"
          onClick={() => {
            setView("dashboard")
          }}
        >
          <span className="app-title-kana">かな</span>Quest
        </button>
        <p className="app-tagline">Master hiragana &amp; katakana</p>
      </header>

      <main className="app-main">
        {view === "dashboard" && (
          <Dashboard
            onStart={startSession}
            onOpenReference={() => {
              setView("reference")
            }}
          />
        )}
        {view === "session" && request && (
          <QuizSession
            key={attempt}
            request={request}
            onExit={() => {
              setView("dashboard")
            }}
            onRetry={() => {
              setAttempt(a => a + 1)
            }}
          />
        )}
        {view === "reference" && (
          <Reference
            onBack={() => {
              setView("dashboard")
            }}
          />
        )}
      </main>
    </div>
  )
}
