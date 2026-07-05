import { useAppSelector } from "../../app/hooks"
import { boxOf } from "../review/srsEngine"
import type { Script } from "./kanaData"
import { HIRAGANA, KATAKANA } from "./kanaData"
import { selectItems } from "./kanaSlice"

/** A gojūon grid for one script, each cell colored by mastery (Leitner box). */
export const KanaGrid = ({ script }: { script: Script }) => {
  const items = useAppSelector(selectItems)
  const chars = script === "hiragana" ? HIRAGANA : KATAKANA

  return (
    <div className="kana-grid">
      {chars.map(kana => {
        const box = boxOf(items, kana.id)
        return (
          <div
            key={kana.id}
            className={`kana-cell box-${String(box)}`}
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
