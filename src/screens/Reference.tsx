import { KanaGrid } from "../features/kana/KanaGrid"

type Props = {
  onBack: () => void
}

export const Reference = ({ onBack }: Props) => (
  <div className="reference">
    <h2>Kana reference</h2>
    <p className="muted">Cell color shows your current mastery level.</p>
    <div className="chart">
      <h3>Hiragana</h3>
      <KanaGrid script="hiragana" />
    </div>
    <div className="chart">
      <h3>Katakana</h3>
      <KanaGrid script="katakana" />
    </div>
    <button type="button" className="btn btn-primary" onClick={onBack}>
      Back to dashboard
    </button>
  </div>
)
