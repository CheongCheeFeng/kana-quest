import { createAppSlice } from "../../app/createAppSlice"
import {
  createReviewItem,
  gradeAnswer,
  type ReviewItem,
  type SessionSettings,
} from "../review/srsEngine"

export type KanaState = {
  /** Review state per introduced kana, keyed by kana id. */
  items: Record<string, ReviewItem>
  settings: SessionSettings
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

    resetProgress: create.reducer(state => {
      state.items = {}
      state.streak = 0
      state.lastStudiedDay = null
      state.reviewsAnswered = 0
    }),
  }),
  selectors: {
    selectItems: state => state.items,
    selectSettings: state => state.settings,
    selectStreak: state => state.streak,
    selectReviewsAnswered: state => state.reviewsAnswered,
  },
})

export const {
  introduceKana,
  answerReview,
  markStudied,
  updateSettings,
  resetProgress,
} = kanaSlice.actions

export const {
  selectItems,
  selectSettings,
  selectStreak,
  selectReviewsAnswered,
} = kanaSlice.selectors
