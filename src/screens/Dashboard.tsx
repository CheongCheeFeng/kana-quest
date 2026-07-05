import { useAppSelector } from "../app/hooks"
import { ALL_KANA } from "../features/kana/kanaData"
import { KanaGrid } from "../features/kana/KanaGrid"
import {
  selectItems,
  selectSettings,
  selectStreak,
} from "../features/kana/kanaSlice"
import { buildSession, getDueItems } from "../features/review/srsEngine"

type Props = {
  onStart: () => void
  onOpenReference: () => void
}

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="stat">
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
)

export const Dashboard = ({ onStart, onOpenReference }: Props) => {
  const items = useAppSelector(selectItems)
  const settings = useAppSelector(selectSettings)
  const streak = useAppSelector(selectStreak)

  const now = Date.now()
  const plan = buildSession(ALL_KANA, items, settings, now)
  const sessionSize = plan.due.length + plan.newItems.length
  const learned = Object.keys(items).length
  const mastered = Object.values(items).filter(item => item.box === 5).length
  const dueNow = getDueItems(items, now).length

  return (
    <div className="dashboard">
      <section className="stats">
        <Stat label="Due now" value={dueNow} />
        <Stat label="New today" value={plan.newItems.length} />
        <Stat
          label="Learned"
          value={`${String(learned)} / ${String(ALL_KANA.length)}`}
        />
        <Stat label="Mastered" value={mastered} />
        <Stat label="Streak" value={`${String(streak)} 🔥`} />
      </section>

      <button
        type="button"
        className="btn btn-primary btn-lg"
        onClick={onStart}
        disabled={sessionSize === 0}
      >
        {sessionSize === 0
          ? "Nothing due right now"
          : `Study ${String(sessionSize)} card${sessionSize === 1 ? "" : "s"}`}
      </button>

      <section className="charts">
        <div className="chart">
          <h3>Hiragana</h3>
          <KanaGrid script="hiragana" />
        </div>
        <div className="chart">
          <h3>Katakana</h3>
          <KanaGrid script="katakana" />
        </div>
      </section>

      <button type="button" className="btn btn-ghost" onClick={onOpenReference}>
        View full reference chart
      </button>
    </div>
  )
}
