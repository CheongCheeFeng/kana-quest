import { useState } from "react"
import "./App.css"
import { QuizSession } from "./features/review/QuizSession"
import { Dashboard } from "./screens/Dashboard"
import { Reference } from "./screens/Reference"

type View = "dashboard" | "session" | "reference"

export const App = () => {
  const [view, setView] = useState<View>("dashboard")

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
            onStart={() => {
              setView("session")
            }}
            onOpenReference={() => {
              setView("reference")
            }}
          />
        )}
        {view === "session" && (
          <QuizSession
            onExit={() => {
              setView("dashboard")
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
