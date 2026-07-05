type Props = {
  correct: number
  total: number
  onDone: () => void
}

/** End-of-session summary. */
export const Results = ({ correct, total, onDone }: Props) => {
  const pct = total === 0 ? 0 : Math.round((correct / total) * 100)
  return (
    <div className="results card">
      <h2>Session complete</h2>
      <div className="results-score">
        {correct} / {total}
      </div>
      <div className="results-pct">{pct}% correct</div>
      <button
        type="button"
        className="btn btn-primary"
        autoFocus
        onClick={onDone}
      >
        Back to dashboard
      </button>
    </div>
  )
}
