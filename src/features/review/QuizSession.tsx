import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import type { KanaChar, Script } from "../kana/kanaData"
import { ALL_KANA, KANA_BY_ID } from "../kana/kanaData"
import {
  answerReview,
  introduceKana,
  markStudied,
  selectItems,
  selectSettings,
} from "../kana/kanaSlice"
import type { Stage } from "./srsEngine"
import { buildSession, makeChoiceOptions, stageForBox } from "./srsEngine"
import { ChoiceQuestion } from "./ChoiceQuestion"
import { Results } from "./Results"
import { TypingQuestion } from "./TypingQuestion"

type QueueEntry = {
  kana: KanaChar
  stage: Stage
  /** Multiple-choice options; empty for typing entries. */
  options: string[]
}

const romajiPool = (script: Script): string[] =>
  ALL_KANA.filter(kana => kana.script === script).map(kana => kana.romaji)

const choiceOptions = (kana: KanaChar): string[] =>
  makeChoiceOptions(kana.romaji, romajiPool(kana.script), 4)

type Props = {
  onExit: () => void
}

export const QuizSession = ({ onExit }: Props) => {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectItems)
  const settings = useAppSelector(selectSettings)

  // Freeze the queue at mount. Grading mutates the store, and we don't want the
  // session to reshuffle mid-way, so we snapshot the plan once.
  const [{ queue, newIds }] = useState(() => {
    const now = Date.now()
    const plan = buildSession(ALL_KANA, items, settings, now)

    const newEntries: QueueEntry[] = plan.newItems.map(kana => ({
      kana,
      stage: "choice",
      options: choiceOptions(kana),
    }))

    const dueEntries: QueueEntry[] = plan.due.map(item => {
      const kana = KANA_BY_ID[item.id]
      const stage = stageForBox(item.box)
      return {
        kana,
        stage,
        options: stage === "choice" ? choiceOptions(kana) : [],
      }
    })

    return {
      queue: [...newEntries, ...dueEntries],
      newIds: plan.newItems.map(kana => kana.id),
    }
  })

  // Introduce the new kana into the store once, on mount. Idempotent.
  useEffect(() => {
    const now = Date.now()
    newIds.forEach(id => {
      dispatch(introduceKana({ id, now }))
    })
  }, [dispatch, newIds])

  const [index, setIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const finished = index >= queue.length

  // Record the study day (for streaks) once the session finishes.
  useEffect(() => {
    if (finished && queue.length > 0) {
      dispatch(markStudied({ now: Date.now() }))
    }
  }, [finished, queue.length, dispatch])

  if (queue.length === 0) {
    return (
      <div className="session card">
        <h2>All caught up 🎉</h2>
        <p className="muted">No reviews are due right now. Come back later!</p>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          Back to dashboard
        </button>
      </div>
    )
  }

  if (finished) {
    return (
      <Results correct={correctCount} total={queue.length} onDone={onExit} />
    )
  }

  const entry = queue[index]

  const handleAnswer = (correct: boolean) => {
    dispatch(answerReview({ id: entry.kana.id, correct, now: Date.now() }))
    if (correct) setCorrectCount(count => count + 1)
    setIndex(current => current + 1)
  }

  return (
    <div className="session">
      <div className="session-progress">
        {index + 1} / {queue.length}
      </div>
      {entry.stage === "choice" ? (
        <ChoiceQuestion
          key={index}
          kana={entry.kana}
          options={entry.options}
          onAnswer={handleAnswer}
        />
      ) : (
        <TypingQuestion key={index} kana={entry.kana} onAnswer={handleAnswer} />
      )}
      <button
        type="button"
        className="btn btn-ghost session-exit"
        onClick={onExit}
      >
        End session
      </button>
    </div>
  )
}
