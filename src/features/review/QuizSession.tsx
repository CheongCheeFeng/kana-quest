import { useEffect, useMemo, useState } from "react"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import type { KanaChar, Script } from "../kana/kanaData"
import { ALL_KANA, HIRAGANA, KATAKANA } from "../kana/kanaData"
import {
  answerQuestion,
  clearRow,
  markStudied,
  selectAtomicReview,
  selectProficiency,
  selectRowsCleared,
} from "../kana/kanaSlice"
import type { QuestionType } from "./learningEngine"
import {
  REVIEW_SIZE,
  currentRowKana,
  makeChoiceOptions,
  pickReview,
  reviewPool,
} from "./learningEngine"
import { ChoiceQuestion } from "./ChoiceQuestion"
import { Results } from "./Results"
import { TypingQuestion } from "./TypingQuestion"

export type SessionRequest =
  | { mode: "row"; script: Script }
  | { mode: "review"; script: Script }
  | {
      mode: "practice"
      scope: "hiragana" | "katakana" | "all"
      questionType: QuestionType
    }

type BuiltSession = {
  kana: KanaChar[]
  questionType: QuestionType
  /** All-or-nothing: credit proficiency only on a clean full pass. */
  atomic: boolean
}

const scopeKana = (scope: "hiragana" | "katakana" | "all"): KanaChar[] =>
  scope === "all" ? ALL_KANA : scope === "hiragana" ? HIRAGANA : KATAKANA

/** Freeze the kana list, question type, and scoring mode from the request. */
const buildSession = (
  request: SessionRequest,
  proficiency: Record<string, number>,
  rowsCleared: { hiragana: number; katakana: number },
  atomicReview: boolean,
): BuiltSession => {
  switch (request.mode) {
    case "row":
      return {
        kana: currentRowKana(request.script, rowsCleared[request.script]),
        questionType: "choice",
        atomic: true,
      }
    case "review":
      return {
        kana: pickReview(reviewPool(request.script, proficiency), REVIEW_SIZE),
        questionType: "choice",
        atomic: atomicReview,
      }
    case "practice":
      return {
        kana: pickReview(scopeKana(request.scope), scopeKana(request.scope).length),
        questionType: request.questionType,
        atomic: false,
      }
  }
}

const romajiPool = (script: Script): string[] =>
  ALL_KANA.filter(kana => kana.script === script).map(kana => kana.romaji)

type Props = {
  request: SessionRequest
  onExit: () => void
  onRetry: () => void
}

export const QuizSession = ({ request, onExit, onRetry }: Props) => {
  const dispatch = useAppDispatch()
  const proficiency = useAppSelector(selectProficiency)
  const rowsCleared = useAppSelector(selectRowsCleared)
  const atomicReview = useAppSelector(selectAtomicReview)

  // Freeze the plan (incl. scoring mode) at mount so grading — which mutates the
  // store — can't reshuffle or re-score the session. Remount rebuilds it.
  const [session] = useState(() =>
    buildSession(request, proficiency, rowsCleared, atomicReview),
  )

  const options = useMemo(
    () =>
      session.questionType === "choice"
        ? session.kana.map(kana =>
            makeChoiceOptions(kana.romaji, romajiPool(kana.script), 4),
          )
        : [],
    [session],
  )

  const [index, setIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const finished = index >= session.kana.length
  const sessionPassed = finished && session.kana.length > 0 && wrongCount === 0

  // Record the study day (for streaks) once a non-empty session finishes.
  useEffect(() => {
    if (finished && session.kana.length > 0) {
      dispatch(markStudied({ now: Date.now() }))
    }
  }, [finished, session.kana.length, dispatch])

  // Atomic sessions (rows always; reviews when the toggle is on) credit
  // proficiency only on a clean full pass — nothing for a wrong answer or a
  // session ended early. Non-atomic sessions credit per-answer in handleAnswer.
  useEffect(() => {
    if (sessionPassed && session.atomic) {
      session.kana.forEach(kana => {
        dispatch(answerQuestion({ id: kana.id, correct: true }))
      })
    }
  }, [sessionPassed, session, dispatch])

  // A cleared row advances the script (row mode only).
  useEffect(() => {
    if (sessionPassed && request.mode === "row") {
      dispatch(clearRow({ script: request.script }))
    }
  }, [sessionPassed, request, dispatch])

  if (session.kana.length === 0) {
    return (
      <div className="session card">
        <h2>Nothing to study here</h2>
        <p className="muted">This set is all caught up.</p>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          Back to dashboard
        </button>
      </div>
    )
  }

  if (finished) {
    const outcome =
      request.mode === "row" ? (wrongCount === 0 ? "passed" : "failed") : undefined
    return (
      <Results
        correct={correctCount}
        total={session.kana.length}
        outcome={outcome}
        onDone={onExit}
        onRetry={outcome === "failed" ? onRetry : undefined}
      />
    )
  }

  const entry = session.kana[index]

  const handleAnswer = (correct: boolean) => {
    // Non-atomic sessions grade each answer as it happens. Atomic sessions defer
    // all crediting to the clean-pass effect above.
    if (!session.atomic) {
      dispatch(answerQuestion({ id: entry.id, correct }))
    }
    if (correct) setCorrectCount(count => count + 1)
    else setWrongCount(count => count + 1)
    setIndex(current => current + 1)
  }

  return (
    <div className="session">
      <div className="session-progress">
        {index + 1} / {session.kana.length}
      </div>
      {session.questionType === "choice" ? (
        <ChoiceQuestion
          key={index}
          kana={entry}
          options={options[index]}
          onAnswer={handleAnswer}
        />
      ) : (
        <TypingQuestion key={index} kana={entry} onAnswer={handleAnswer} />
      )}
      <button type="button" className="btn btn-ghost session-exit" onClick={onExit}>
        End session
      </button>
    </div>
  )
}
