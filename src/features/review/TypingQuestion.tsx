import { useState } from "react"
import type { KanaChar } from "../kana/kanaData"
import { isAnswerCorrect } from "./learningEngine"

type Props = {
  kana: KanaChar
  onAnswer: (correct: boolean) => void
}

/** Typing question: see a kana, type its romaji reading (stronger recall). */
export const TypingQuestion = ({ kana, onAnswer }: Props) => {
  const [value, setValue] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const isCorrect = isAnswerCorrect(kana, value)

  const submit = () => {
    if (!submitted && value.trim() !== "") setSubmitted(true)
  }

  const inputClass = submitted
    ? isCorrect
      ? "answer-input is-correct"
      : "answer-input is-wrong"
    : "answer-input"

  return (
    <form
      className="question card"
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="prompt">{kana.char}</div>
      <input
        className={inputClass}
        value={value}
        onChange={event => {
          setValue(event.target.value)
        }}
        disabled={submitted}
        placeholder="type romaji…"
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        aria-label="Romaji answer"
      />
      {submitted ? (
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
      ) : (
        <button
          type="submit"
          className="btn btn-primary"
          disabled={value.trim() === ""}
        >
          Check
        </button>
      )}
    </form>
  )
}
