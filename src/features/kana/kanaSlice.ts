import { createAppSlice } from "../../app/createAppSlice"
import { MASTERY_THRESHOLD, totalRows } from "../review/learningEngine"

export type KanaState = {
  /** Per-kana proficiency: count of correct answers, capped at MASTERY_THRESHOLD. */
  proficiency: Record<string, number>
  /** Rows passed per script, in order (0..11). */
  rowsCleared: { hiragana: number; katakana: number }
  /** Consecutive-day study streak. */
  streak: number
  /** Local day-number (days since epoch) of the last study session. */
  lastStudiedDay: number | null
  /** Lifetime count of questions answered. */
  reviewsAnswered: number
  /** When true, review sessions are all-or-nothing like row sessions. */
  atomicReview: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Local-time day number (days since epoch), so streaks respect the user's day. */
const localDayNumber = (ts: number): number => {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return Math.round(d.getTime() / DAY_MS)
}

const initialState: KanaState = {
  proficiency: {},
  rowsCleared: { hiragana: 0, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
  atomicReview: false,
}

export const kanaSlice = createAppSlice({
  name: "kana",
  initialState,
  reducers: create => ({
    answerQuestion: create.reducer<{ id: string; correct: boolean }>(
      (state, action) => {
        const { id, correct } = action.payload
        state.reviewsAnswered += 1
        if (correct) {
          const next = Math.min(MASTERY_THRESHOLD, (state.proficiency[id] ?? 0) + 1)
          state.proficiency[id] = next
        }
      },
    ),

    clearRow: create.reducer<{ script: "hiragana" | "katakana" }>(
      (state, action) => {
        const { script } = action.payload
        state.rowsCleared[script] = Math.min(
          totalRows(script),
          state.rowsCleared[script] + 1,
        )
      },
    ),

    markStudied: create.reducer<{ now: number }>((state, action) => {
      const today = localDayNumber(action.payload.now)
      if (state.lastStudiedDay === today) return
      state.streak = state.lastStudiedDay === today - 1 ? state.streak + 1 : 1
      state.lastStudiedDay = today
    }),

    resetProgress: create.reducer(state => {
      state.proficiency = {}
      state.rowsCleared = { hiragana: 0, katakana: 0 }
      state.streak = 0
      state.lastStudiedDay = null
      state.reviewsAnswered = 0
    }),

    toggleAtomicReview: create.reducer(state => {
      state.atomicReview = !state.atomicReview
    }),
  }),
  selectors: {
    selectProficiency: state => state.proficiency,
    selectRowsCleared: state => state.rowsCleared,
    selectStreak: state => state.streak,
    selectReviewsAnswered: state => state.reviewsAnswered,
    // The type says this is always a boolean, but state hydrated from a v2
    // localStorage blob saved before this field existed (see persistence.ts,
    // which does an unchecked JSON.parse) can genuinely lack it at runtime.
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    selectAtomicReview: state => state.atomicReview ?? false,
  },
})

export const {
  answerQuestion,
  clearRow,
  markStudied,
  resetProgress,
  toggleAtomicReview,
} = kanaSlice.actions

export const {
  selectProficiency,
  selectRowsCleared,
  selectStreak,
  selectReviewsAnswered,
  selectAtomicReview,
} = kanaSlice.selectors
