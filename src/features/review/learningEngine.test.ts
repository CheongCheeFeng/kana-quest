import type { KanaChar } from "../kana/kanaData"
import { HIRAGANA } from "../kana/kanaData"
import {
  allMastered,
  currentRowKana,
  isAnswerCorrect,
  isMastered,
  makeChoiceOptions,
  masteredCount,
  normalizeAnswer,
  pickReview,
  reviewPool,
  scriptStage,
  totalRows,
} from "./learningEngine"

// Give every kana `n` correct answers.
const masterAll = (n: number): Record<string, number> =>
  Object.fromEntries(HIRAGANA.map(k => [k.id, n]))

describe("mastery helpers", () => {
  it("masters a kana at 3 correct answers", () => {
    expect(isMastered({ "h-a": 2 }, "h-a")).toBe(false)
    expect(isMastered({ "h-a": 3 }, "h-a")).toBe(true)
    expect(isMastered({}, "h-a")).toBe(false)
  })

  it("counts mastered kana in a list", () => {
    expect(masteredCount({ "h-a": 3, "h-i": 1 }, HIRAGANA)).toBe(1)
  })

  it("allMastered needs all 92", () => {
    expect(allMastered(masterAll(3))).toBe(false) // only hiragana mastered
    expect(allMastered({})).toBe(false)
  })
})

describe("rows", () => {
  it("reports 11 rows per script", () => {
    expect(totalRows("hiragana")).toBe(11)
    expect(totalRows("katakana")).toBe(11)
  })

  it("currentRowKana returns the row at the cleared index", () => {
    expect(currentRowKana("hiragana", 0).map(k => k.romaji)).toEqual([
      "a", "i", "u", "e", "o",
    ])
    expect(currentRowKana("hiragana", 1)[0].romaji).toBe("ka")
    expect(currentRowKana("hiragana", 11)).toEqual([]) // past the end
  })
})

describe("scriptStage", () => {
  it("is 'learn' until all rows are cleared", () => {
    expect(scriptStage("hiragana", 0, {})).toBe("learn")
    expect(scriptStage("hiragana", 10, {})).toBe("learn")
  })

  it("is 'review' when rows are done but kana remain unmastered", () => {
    expect(scriptStage("hiragana", 11, {})).toBe("review")
  })

  it("is 'done' when rows are done and every kana is mastered", () => {
    expect(scriptStage("hiragana", 11, masterAll(3))).toBe("done")
  })
})

describe("reviewPool + pickReview", () => {
  it("excludes mastered kana from the pool", () => {
    const proficiency = { ...masterAll(3), "h-a": 0, "h-i": 0 }
    const pool = reviewPool("hiragana", proficiency)
    expect(pool.map(k => k.id).sort()).toEqual(["h-a", "h-i"])
  })

  it("picks at most `size` kana", () => {
    const seq = (): number => 0 // deterministic
    const pool = reviewPool("hiragana", {})
    expect(pickReview(pool, 10, seq)).toHaveLength(10)
    expect(pickReview(pool.slice(0, 3), 10, seq)).toHaveLength(3)
  })
})

describe("retained answer helpers", () => {
  const shi: KanaChar = {
    id: "h-shi", char: "し", romaji: "shi", alt: ["si"],
    script: "hiragana", group: "h-s",
  }
  it("normalizes, accepts canonical + alternates, rejects wrong", () => {
    expect(normalizeAnswer("  Shi ")).toBe("shi")
    expect(isAnswerCorrect(shi, "shi")).toBe(true)
    expect(isAnswerCorrect(shi, "SI")).toBe(true)
    expect(isAnswerCorrect(shi, "chi")).toBe(false)
  })
  it("makeChoiceOptions always includes the correct answer, sized n", () => {
    const seq = (values: number[]): (() => number) => {
      let i = 0
      return () => values[i++ % values.length]
    }
    const opts = makeChoiceOptions("ka", ["a", "i", "u", "e", "o", "ki"], 4, seq([0.1, 0.5, 0.9, 0.3]))
    expect(opts).toContain("ka")
    expect(opts).toHaveLength(4)
    expect(new Set(opts).size).toBe(4)
  })
})
