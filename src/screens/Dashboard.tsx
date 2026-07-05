import { useState } from "react"
import { useAppDispatch, useAppSelector } from "../app/hooks"
import type { Script } from "../features/kana/kanaData"
import { ALL_KANA, HIRAGANA, KATAKANA } from "../features/kana/kanaData"
import { KanaGrid } from "../features/kana/KanaGrid"
import {
  selectAtomicReview,
  selectProficiency,
  selectRowsCleared,
  selectStreak,
  toggleAtomicReview,
} from "../features/kana/kanaSlice"
import {
  REVIEW_SIZE,
  allMastered,
  currentRowKana,
  masteredCount,
  reviewPool,
  scriptStage,
  totalRows,
} from "../features/review/learningEngine"
import type { QuestionType } from "../features/review/learningEngine"
import type { SessionRequest } from "../features/review/QuizSession"

type Props = {
  onStart: (request: SessionRequest) => void
  onOpenReference: () => void
}

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="stat">
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
)

const ScriptCard = ({
  script,
  title,
  onStart,
}: {
  script: Script
  title: string
  onStart: (request: SessionRequest) => void
}) => {
  const proficiency = useAppSelector(selectProficiency)
  const rowsCleared = useAppSelector(selectRowsCleared)
  const chars = script === "hiragana" ? HIRAGANA : KATAKANA

  const stage = scriptStage(script, rowsCleared[script], proficiency)
  const mastered = masteredCount(proficiency, chars)
  const cleared = rowsCleared[script]

  const action = () => {
    if (stage === "learn") {
      const row = currentRowKana(script, cleared)
      return (
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => {
            onStart({ mode: "row", script })
          }}
        >
          Learn {row.map(k => k.char).join(" ")}
        </button>
      )
    }
    if (stage === "review") {
      const remaining = Math.min(REVIEW_SIZE, reviewPool(script, proficiency).length)
      return (
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => {
            onStart({ mode: "review", script })
          }}
        >
          Review {remaining}
        </button>
      )
    }
    return (
      <button type="button" className="btn btn-primary btn-lg" disabled>
        ✓ Mastered
      </button>
    )
  }

  return (
    <div className="script-card card">
      <h3>{title}</h3>
      <p className="muted">
        Rows {cleared} / {totalRows(script)} · Mastered {mastered} / {chars.length}
      </p>
      {action()}
      <KanaGrid script={script} />
    </div>
  )
}

const PracticeCard = ({
  onStart,
}: {
  onStart: (request: SessionRequest) => void
}) => {
  const [scope, setScope] = useState<"hiragana" | "katakana" | "all">("all")
  const [questionType, setQuestionType] = useState<QuestionType>("choice")

  return (
    <div className="practice card">
      <h3>Free practice</h3>
      <div className="practice-controls">
        <label>
          Scope
          <select
            value={scope}
            onChange={e => {
              setScope(e.target.value as "hiragana" | "katakana" | "all")
            }}
          >
            <option value="all">All kana</option>
            <option value="hiragana">Hiragana</option>
            <option value="katakana">Katakana</option>
          </select>
        </label>
        <label>
          Question
          <select
            value={questionType}
            onChange={e => {
              setQuestionType(e.target.value as QuestionType)
            }}
          >
            <option value="choice">Multiple choice</option>
            <option value="typing">Typing</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        className="btn btn-primary btn-lg"
        onClick={() => {
          onStart({ mode: "practice", scope, questionType })
        }}
      >
        Start practice
      </button>
    </div>
  )
}

export const Dashboard = ({ onStart, onOpenReference }: Props) => {
  const dispatch = useAppDispatch()
  const proficiency = useAppSelector(selectProficiency)
  const streak = useAppSelector(selectStreak)
  const atomicReview = useAppSelector(selectAtomicReview)
  const graduated = allMastered(proficiency)
  const totalMastered = masteredCount(proficiency, ALL_KANA)

  return (
    <div className="dashboard">
      <section className="stats">
        <Stat label="Mastered" value={`${String(totalMastered)} / 92`} />
        <Stat label="Streak" value={`${String(streak)} 🔥`} />
      </section>

      <section className="script-cards">
        <ScriptCard script="hiragana" title="Hiragana" onStart={onStart} />
        <ScriptCard script="katakana" title="Katakana" onStart={onStart} />
      </section>

      {graduated ? (
        <PracticeCard onStart={onStart} />
      ) : (
        <p className="muted practice-locked">
          🔒 Free practice &amp; typing unlock once all 92 kana are mastered.
        </p>
      )}

      <button
        type="button"
        className="btn btn-ghost"
        aria-pressed={atomicReview}
        onClick={() => {
          dispatch(toggleAtomicReview())
        }}
      >
        Strict review: {atomicReview ? "On" : "Off"}
      </button>

      <button type="button" className="btn btn-ghost" onClick={onOpenReference}>
        View full reference chart
      </button>
    </div>
  )
}
