import {
  answerQuestion,
  answerReview,
  clearRow,
  introduceKana,
  type KanaState,
  kanaSlice,
  markStudied,
  resetProgress,
  updateSettings,
} from "./kanaSlice"

const NOW = 1_700_000_000_000
const DAY = 24 * 60 * 60 * 1000
const reducer = kanaSlice.reducer
const base = (): KanaState => kanaSlice.getInitialState()

describe("introduceKana", () => {
  it("adds a new item in box 1", () => {
    const state = reducer(base(), introduceKana({ id: "h-a", now: NOW }))
    expect(state.items["h-a"].box).toBe(1)
    expect(state.items["h-a"].dueAt).toBe(NOW)
  })

  it("does not overwrite an already-introduced item", () => {
    let state = reducer(base(), introduceKana({ id: "h-a", now: NOW }))
    state = reducer(state, answerReview({ id: "h-a", correct: true, now: NOW }))
    const before = state.items["h-a"]
    state = reducer(state, introduceKana({ id: "h-a", now: NOW + 1000 }))
    expect(state.items["h-a"]).toEqual(before)
  })
})

describe("answerReview", () => {
  it("promotes the item and counts the review on a correct answer", () => {
    let state = reducer(base(), introduceKana({ id: "h-a", now: NOW }))
    state = reducer(state, answerReview({ id: "h-a", correct: true, now: NOW }))
    expect(state.items["h-a"].box).toBe(2)
    expect(state.reviewsAnswered).toBe(1)
  })

  it("ignores an answer for an unknown item", () => {
    const state = reducer(
      base(),
      answerReview({ id: "does-not-exist", correct: true, now: NOW }),
    )
    expect(state.reviewsAnswered).toBe(0)
  })
})

describe("markStudied", () => {
  it("starts the streak at 1", () => {
    const state = reducer(base(), markStudied({ now: NOW }))
    expect(state.streak).toBe(1)
  })

  it("does not double-count studying twice in one day", () => {
    let state = reducer(base(), markStudied({ now: NOW }))
    state = reducer(state, markStudied({ now: NOW + 60_000 }))
    expect(state.streak).toBe(1)
  })

  it("increments the streak on a consecutive day", () => {
    let state = reducer(base(), markStudied({ now: NOW }))
    state = reducer(state, markStudied({ now: NOW + DAY }))
    expect(state.streak).toBe(2)
  })

  it("resets the streak after a missed day", () => {
    let state = reducer(base(), markStudied({ now: NOW }))
    state = reducer(state, markStudied({ now: NOW + 3 * DAY }))
    expect(state.streak).toBe(1)
  })
})

describe("updateSettings", () => {
  it("merges partial settings", () => {
    const state = reducer(base(), updateSettings({ newPerSession: 10 }))
    expect(state.settings.newPerSession).toBe(10)
    expect(state.settings.sessionSize).toBe(base().settings.sessionSize)
  })
})

describe("resetProgress", () => {
  it("clears items, streak and counters", () => {
    let state = reducer(base(), introduceKana({ id: "h-a", now: NOW }))
    state = reducer(state, markStudied({ now: NOW }))
    state = reducer(state, resetProgress())
    expect(state.items).toEqual({})
    expect(state.streak).toBe(0)
    expect(state.reviewsAnswered).toBe(0)
  })
})

describe("answerQuestion", () => {
  it("adds proficiency on a correct answer and counts the review", () => {
    let state = reducer(base(), answerQuestion({ id: "h-a", correct: true }))
    expect(state.proficiency["h-a"]).toBe(1)
    expect(state.reviewsAnswered).toBe(1)
    state = reducer(state, answerQuestion({ id: "h-a", correct: true }))
    state = reducer(state, answerQuestion({ id: "h-a", correct: true }))
    state = reducer(state, answerQuestion({ id: "h-a", correct: true }))
    expect(state.proficiency["h-a"]).toBe(3) // capped at MASTERY_THRESHOLD
  })

  it("does not add proficiency on a wrong answer but still counts it", () => {
    const state = reducer(base(), answerQuestion({ id: "h-a", correct: false }))
    expect(state.proficiency["h-a"]).toBeUndefined()
    expect(state.reviewsAnswered).toBe(1)
  })
})

describe("clearRow", () => {
  it("advances the cleared-row count for a script, clamped at 11", () => {
    let state = reducer(base(), clearRow({ script: "hiragana" }))
    expect(state.rowsCleared.hiragana).toBe(1)
    expect(state.rowsCleared.katakana).toBe(0)
    for (let i = 0; i < 20; i++) state = reducer(state, clearRow({ script: "hiragana" }))
    expect(state.rowsCleared.hiragana).toBe(11)
  })
})
