import { ALL_KANA } from "../kana/kanaData"
import type { KanaChar } from "../kana/kanaData"
import type { ReviewItem } from "./srsEngine"
import {
  buildSession,
  createReviewItem,
  getDueItems,
  gradeAnswer,
  INTERVALS_MS,
  isAnswerCorrect,
  makeChoiceOptions,
  MAX_BOX,
  normalizeAnswer,
  pickNewItems,
  stageForBox,
} from "./srsEngine"

const NOW = 1_700_000_000_000

const itemsById = (items: ReviewItem[]): Record<string, ReviewItem> =>
  Object.fromEntries(items.map(i => [i.id, i]))

describe("createReviewItem", () => {
  it("starts a new item in box 1, due immediately", () => {
    const item = createReviewItem("h-a", NOW)
    expect(item).toEqual({
      id: "h-a",
      box: 1,
      dueAt: NOW,
      totalCorrect: 0,
      totalWrong: 0,
      introducedAt: NOW,
    })
  })
})

describe("stageForBox", () => {
  it("uses multiple choice for boxes 1 and 2", () => {
    expect(stageForBox(1)).toBe("choice")
    expect(stageForBox(2)).toBe("choice")
  })

  it("graduates to typing at box 3 and above", () => {
    expect(stageForBox(3)).toBe("typing")
    expect(stageForBox(4)).toBe("typing")
    expect(stageForBox(5)).toBe("typing")
  })
})

describe("gradeAnswer", () => {
  it("promotes one box and schedules the next review on a correct answer", () => {
    const item = createReviewItem("h-a", NOW)
    const graded = gradeAnswer(item, true, NOW)
    expect(graded.box).toBe(2)
    expect(graded.dueAt).toBe(NOW + INTERVALS_MS[2])
    expect(graded.totalCorrect).toBe(1)
    expect(graded.totalWrong).toBe(0)
  })

  it("does not promote past the max box", () => {
    const item: ReviewItem = { ...createReviewItem("h-a", NOW), box: MAX_BOX }
    const graded = gradeAnswer(item, true, NOW)
    expect(graded.box).toBe(MAX_BOX)
    expect(graded.dueAt).toBe(NOW + INTERVALS_MS[MAX_BOX])
  })

  it("demotes to box 1 and reschedules soon on a wrong answer", () => {
    const item: ReviewItem = { ...createReviewItem("h-a", NOW), box: 4 }
    const graded = gradeAnswer(item, false, NOW)
    expect(graded.box).toBe(1)
    expect(graded.dueAt).toBe(NOW + INTERVALS_MS[1])
    expect(graded.totalWrong).toBe(1)
    expect(graded.totalCorrect).toBe(0)
  })
})

describe("getDueItems", () => {
  it("returns only items due at or before now, earliest first", () => {
    const items = itemsById([
      { ...createReviewItem("h-a", NOW), dueAt: NOW - 100 },
      { ...createReviewItem("h-i", NOW), dueAt: NOW + 100 },
      { ...createReviewItem("h-u", NOW), dueAt: NOW - 500 },
    ])
    const due = getDueItems(items, NOW)
    expect(due.map(i => i.id)).toEqual(["h-u", "h-a"])
  })
})

describe("pickNewItems", () => {
  it("returns the first not-yet-introduced kana in learning order", () => {
    const introduced = itemsById([createReviewItem(ALL_KANA[0].id, NOW)])
    const picked = pickNewItems(ALL_KANA, introduced, 3)
    expect(picked.map(k => k.id)).toEqual([
      ALL_KANA[1].id,
      ALL_KANA[2].id,
      ALL_KANA[3].id,
    ])
  })

  it("returns nothing when count is zero or negative", () => {
    expect(pickNewItems(ALL_KANA, {}, 0)).toEqual([])
    expect(pickNewItems(ALL_KANA, {}, -2)).toEqual([])
  })
})

describe("buildSession", () => {
  it("combines due reviews (capped by sessionSize) with new kana (capped by newPerSession)", () => {
    const items = itemsById([
      { ...createReviewItem("h-a", NOW), dueAt: NOW - 10 },
      { ...createReviewItem("h-i", NOW), dueAt: NOW - 20 },
      { ...createReviewItem("h-u", NOW), dueAt: NOW + 10_000 }, // not due
    ])
    const plan = buildSession(
      ALL_KANA,
      items,
      { newPerSession: 2, sessionSize: 5 },
      NOW,
    )
    expect(plan.due.map(i => i.id)).toEqual(["h-i", "h-a"])
    expect(plan.newItems).toHaveLength(2)
    // new items must be ones not already introduced
    expect(plan.newItems.every(k => !(k.id in items))).toBe(true)
  })
})

describe("normalizeAnswer", () => {
  it("lowercases and trims", () => {
    expect(normalizeAnswer("  Shi ")).toBe("shi")
  })
})

describe("isAnswerCorrect", () => {
  const shi: KanaChar = {
    id: "h-shi",
    char: "し",
    romaji: "shi",
    alt: ["si"],
    script: "hiragana",
    group: "h-s",
  }

  it("accepts the canonical romaji", () => {
    expect(isAnswerCorrect(shi, "shi")).toBe(true)
  })

  it("accepts alternate spellings", () => {
    expect(isAnswerCorrect(shi, "SI")).toBe(true)
  })

  it("rejects wrong readings", () => {
    expect(isAnswerCorrect(shi, "chi")).toBe(false)
  })
})

describe("makeChoiceOptions", () => {
  const pool = ["a", "i", "u", "e", "o", "ka", "ki"]
  const seq = (values: number[]): (() => number) => {
    let idx = 0
    return () => values[idx++ % values.length]
  }

  it("always includes the correct answer", () => {
    const opts = makeChoiceOptions("ka", pool, 4, seq([0]))
    expect(opts).toContain("ka")
  })

  it("returns the requested number of unique options", () => {
    const opts = makeChoiceOptions("ka", pool, 4, seq([0.1, 0.5, 0.9, 0.3]))
    expect(opts).toHaveLength(4)
    expect(new Set(opts).size).toBe(4)
  })

  it("never uses the correct answer as its own distractor", () => {
    const opts = makeChoiceOptions("a", pool, 4, seq([0]))
    expect(opts.filter(o => o === "a")).toHaveLength(1)
  })
})
