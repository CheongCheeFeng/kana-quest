import type { KanaState } from "../features/kana/kanaSlice"
import { loadState, saveState } from "./persistence"

const sampleKana: KanaState = {
  proficiency: { "h-a": 2, "h-i": 3 },
  rowsCleared: { hiragana: 2, katakana: 0 },
  streak: 2,
  lastStudiedDay: 100,
  reviewsAnswered: 5,
  atomicReview: true,
}

beforeEach(() => {
  localStorage.clear()
})

test("round-trips the kana slice through localStorage (v2)", () => {
  saveState({ kana: sampleKana })
  expect(loadState()).toEqual({ kana: sampleKana })
})

test("returns undefined when nothing is stored", () => {
  expect(loadState()).toBeUndefined()
})

test("ignores stale v1 SRS data (fresh start after the model change)", () => {
  localStorage.setItem("kanaquest.v1", JSON.stringify({ kana: { items: {} } }))
  expect(loadState()).toBeUndefined()
})

test("returns undefined (rather than throwing) on corrupt data", () => {
  localStorage.setItem("kanaquest.v2", "{not valid json")
  expect(loadState()).toBeUndefined()
})
