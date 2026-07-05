import { createAppSlice } from "../../app/createAppSlice"
import {
  createReviewItem,
  gradeAnswer,
  type ReviewItem,
  type SessionSettings,
} from "../review/srsEngine"
import { MASTERY_THRESHOLD, totalRows } from "../review/learningEngine"

export type KanaState = {
  /** Review state per introduced kana, keyed by kana id. (legacy SRS — removed in cleanup) */
  items: Record<string, ReviewItem>
  settings: SessionSettings
  /** Per-kana proficiency: count of correct answers, capped at MASTERY_THRESHOLD. */
  proficiency: Record<string, number>
  /** Rows passed per script, in order (0..11). */
  rowsCleared: { hiragana: number; katakana: number }
  /** Consecutive-day study streak. */
  streak: number
  /** Local day-number (days since epoch) of the last study session. */
  lastStudiedDay: number | null
  /** Lifetime count of reviews answered. */
  reviewsAnswered: number
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Local-time day number (days since epoch), so streaks respect the user's day. */
const localDayNumber = (ts: number): number => {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return Math.round(d.getTime() / DAY_MS)
}

const initialState: KanaState = {
  items: {},
  settings: { newPerSession: 5, sessionSize: 20 },
  proficiency: {},
  rowsCleared: { hiragana: 0, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
}

export const kanaSlice = createAppSlice({
  name: "kana",
  initialState,
  reducers: create => ({
    introduceKana: create.reducer<{ id: string; now: number }>(
      (state, action) => {
        const { id, now } = action.payload
        if (!(id in state.items)) {
          state.items[id] = createReviewItem(id, now)
        }
      },
    ),

    answerReview: create.reducer<{ id: string; correct: boolean; now: number }>(
      (state, action) => {
        const { id, correct, now } = action.payload
        if (!(id in state.items)) return
        state.items[id] = gradeAnswer(state.items[id], correct, now)
        state.reviewsAnswered += 1
      },
    ),

    markStudied: create.reducer<{ now: number }>((state, action) => {
      const today = localDayNumber(action.payload.now)
      if (state.lastStudiedDay === today) return
      state.streak = state.lastStudiedDay === today - 1 ? state.streak + 1 : 1
      state.lastStudiedDay = today
    }),

    updateSettings: create.reducer<Partial<SessionSettings>>(
      (state, action) => {
        state.settings = { ...state.settings, ...action.payload }
      },
    ),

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

    resetProgress: create.reducer(state => {
      state.items = {}
      state.proficiency = {}
      state.rowsCleared = { hiragana: 0, katakana: 0 }
      state.streak = 0
      state.lastStudiedDay = null
      state.reviewsAnswered = 0
    }),
  }),
  selectors: {
    selectItems: state => state.items,
    selectSettings: state => state.settings,
    selectProficiency: state => state.proficiency,
    selectRowsCleared: state => state.rowsCleared,
    selectStreak: state => state.streak,
    selectReviewsAnswered: state => state.reviewsAnswered,
  },
})

export const {
  introduceKana,
  answerReview,
  answerQuestion,
  clearRow,
  markStudied,
  updateSettings,
  resetProgress,
} = kanaSlice.actions

export const {
  selectItems,
  selectSettings,
  selectProficiency,
  selectRowsCleared,
  selectStreak,
  selectReviewsAnswered,
} = kanaSlice.selectors
