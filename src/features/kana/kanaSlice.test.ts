import {
  answerQuestion,
  clearRow,
  type KanaState,
  kanaSlice,
  markStudied,
  resetProgress,
  toggleAtomicReview,
} from "./kanaSlice"

const NOW = 1_700_000_000_000
const DAY = 24 * 60 * 60 * 1000
const reducer = kanaSlice.reducer
const base = (): KanaState => kanaSlice.getInitialState()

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

describe("resetProgress", () => {
  it("clears proficiency, rows, streak and counters", () => {
    let state = reducer(base(), answerQuestion({ id: "h-a", correct: true }))
    state = reducer(state, clearRow({ script: "hiragana" }))
    state = reducer(state, markStudied({ now: NOW }))
    state = reducer(state, resetProgress())
    expect(state.proficiency).toEqual({})
    expect(state.rowsCleared).toEqual({ hiragana: 0, katakana: 0 })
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

describe("toggleAtomicReview", () => {
  it("defaults to false and flips on each toggle", () => {
    expect(base().atomicReview).toBe(false)
    let state = reducer(base(), toggleAtomicReview())
    expect(state.atomicReview).toBe(true)
    state = reducer(state, toggleAtomicReview())
    expect(state.atomicReview).toBe(false)
  })
})
