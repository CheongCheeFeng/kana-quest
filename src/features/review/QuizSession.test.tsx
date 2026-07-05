import { screen } from "@testing-library/react"
import { renderWithProviders } from "../../utils/test-utils"
import type { KanaState } from "../kana/kanaSlice"
import { QuizSession } from "./QuizSession"

const freshKanaState = (newPerSession: number): KanaState => ({
  items: {},
  settings: { newPerSession, sessionSize: 20 },
  proficiency: {},
  rowsCleared: { hiragana: 0, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
})

// The learning order starts あ (a), い (i), う (u).
const answerChoice = async (
  user: ReturnType<typeof renderWithProviders>["user"],
  char: string,
  romaji: string,
) => {
  expect(screen.getByText(char)).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: romaji }))
  await user.click(screen.getByRole("button", { name: "Next" }))
}

test("runs new kana as multiple choice and finishes with a score", async () => {
  const onExit = vi.fn()
  const { user, store } = renderWithProviders(<QuizSession onExit={onExit} />, {
    preloadedState: { kana: freshKanaState(3) },
  })

  await answerChoice(user, "あ", "a")
  await answerChoice(user, "い", "i")
  await answerChoice(user, "う", "u")

  expect(screen.getByText("Session complete")).toBeInTheDocument()
  expect(screen.getByText("3 / 3")).toBeInTheDocument()

  // The answered kana are now tracked in the store, promoted out of box 1.
  const { items, reviewsAnswered } = store.getState().kana
  expect(reviewsAnswered).toBe(3)
  expect(items["h-a"].box).toBe(2)

  await user.click(screen.getByRole("button", { name: /back to dashboard/i }))
  expect(onExit).toHaveBeenCalledOnce()
})

test("shows a caught-up message when nothing is due and no new kana remain", () => {
  const onExit = vi.fn()
  renderWithProviders(<QuizSession onExit={onExit} />, {
    preloadedState: { kana: freshKanaState(0) },
  })

  expect(screen.getByText(/all caught up/i)).toBeInTheDocument()
})
