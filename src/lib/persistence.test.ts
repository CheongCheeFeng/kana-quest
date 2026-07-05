import type { KanaState } from "../features/kana/kanaSlice"
import { loadState, saveState } from "./persistence"

const sampleKana: KanaState = {
  items: {
    "h-a": {
      id: "h-a",
      box: 3,
      dueAt: 123,
      totalCorrect: 4,
      totalWrong: 1,
      introducedAt: 0,
    },
  },
  settings: { newPerSession: 5, sessionSize: 20 },
  proficiency: { "h-a": 2 },
  rowsCleared: { hiragana: 1, katakana: 0 },
  streak: 2,
  lastStudiedDay: 100,
  reviewsAnswered: 5,
}

beforeEach(() => {
  localStorage.clear()
})

test("round-trips the kana slice through localStorage", () => {
  saveState({ kana: sampleKana })
  expect(loadState()).toEqual({ kana: sampleKana })
})

test("returns undefined when nothing is stored", () => {
  expect(loadState()).toBeUndefined()
})

test("returns undefined (rather than throwing) on corrupt data", () => {
  localStorage.setItem("kanaquest.v1", "{not valid json")
  expect(loadState()).toBeUndefined()
})
