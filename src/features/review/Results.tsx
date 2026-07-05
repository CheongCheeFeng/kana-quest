type Props = {
  correct: number
  total: number
  /** Present only for row sessions: whether the row was cleared. */
  outcome?: "passed" | "failed"
  onDone: () => void
  /** Present only when the row failed — restart the same row. */
  onRetry?: () => void
}

/** End-of-session summary. Row sessions show a pass/fail headline + retry. */
export const Results = ({ correct, total, outcome, onDone, onRetry }: Props) => {
  const pct = total === 0 ? 0 : Math.round((correct / total) * 100)

  const heading =
    outcome === "passed"
      ? "Row cleared 🎉"
      : outcome === "failed"
        ? "Keep going"
        : "Session complete"

  return (
    <div className="results card">
      <h2>{heading}</h2>
      <div className="results-score">
        {correct} / {total}
      </div>
      <div className="results-pct">{pct}% correct</div>
      {outcome === "failed" && onRetry ? (
        <button type="button" className="btn btn-primary" autoFocus onClick={onRetry}>
          Try this row again
        </button>
      ) : null}
      <button
        type="button"
        className={outcome === "failed" ? "btn btn-ghost" : "btn btn-primary"}
        autoFocus={outcome !== "failed"}
        onClick={onDone}
      >
        Back to dashboard
      </button>
    </div>
  )
}
