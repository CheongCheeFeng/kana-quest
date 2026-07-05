import { useState } from "react"
import type { KanaChar } from "../kana/kanaData"
import { isAnswerCorrect } from "./learningEngine"

type Props = {
  kana: KanaChar
  options: string[]
  onAnswer: (correct: boolean) => void
}

/** Multiple-choice question: see a kana, tap its romaji reading. */
export const ChoiceQuestion = ({ kana, options, onAnswer }: Props) => {
  const [selected, setSelected] = useState<string | null>(null)
  const answered = selected !== null
  const isCorrect = selected !== null && isAnswerCorrect(kana, selected)

  const optionClass = (opt: string): string => {
    if (!answered) return "choice-btn"
    if (opt === kana.romaji) return "choice-btn is-correct"
    if (opt === selected) return "choice-btn is-wrong"
    return "choice-btn is-dim"
  }

  return (
    <div className="question card">
      <div className="prompt">{kana.char}</div>
      <div className="choices">
        {options.map(opt => (
          <button
            key={opt}
            type="button"
            className={optionClass(opt)}
            disabled={answered}
            onClick={() => {
              setSelected(opt)
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      {answered && (
        <div className="feedback">
          <span className={isCorrect ? "fb-correct" : "fb-wrong"}>
            {isCorrect ? "Correct!" : `Answer: ${kana.romaji}`}
          </span>
          <button
            type="button"
            className="btn btn-primary"
            autoFocus
            onClick={() => {
              onAnswer(isCorrect)
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
