import { useAppSelector } from "../../app/hooks"
import { isMastered } from "../review/learningEngine"
import type { Script } from "./kanaData"
import { HIRAGANA, KATAKANA } from "./kanaData"
import { selectProficiency } from "./kanaSlice"

/** A gojūon grid for one script, each cell shaded by proficiency (0–3). */
export const KanaGrid = ({ script }: { script: Script }) => {
  const proficiency = useAppSelector(selectProficiency)
  const chars = script === "hiragana" ? HIRAGANA : KATAKANA

  return (
    <div className="kana-grid">
      {chars.map(kana => {
        const level = proficiency[kana.id] ?? 0
        const cls = isMastered(proficiency, kana.id)
          ? "prof-mastered"
          : `prof-${String(level)}`
        return (
          <div
            key={kana.id}
            className={`kana-cell ${cls}`}
            title={`${kana.char} = ${kana.romaji}`}
          >
            <span className="cell-char">{kana.char}</span>
            <span className="cell-romaji">{kana.romaji}</span>
          </div>
        )
      })}
    </div>
  )
}
