import { screen } from "@testing-library/react"
import { renderWithProviders } from "../../utils/test-utils"
import { HIRAGANA } from "../kana/kanaData"
import type { KanaState } from "../kana/kanaSlice"
import { QuizSession } from "./QuizSession"
import type { SessionRequest } from "./QuizSession"

const freshKanaState = (): KanaState => ({
  proficiency: {},
  rowsCleared: { hiragana: 0, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
  atomicReview: false,
})

const answerChoice = async (
  user: ReturnType<typeof renderWithProviders>["user"],
  char: string,
  romaji: string,
) => {
  expect(screen.getByText(char)).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: romaji }))
  await user.click(screen.getByRole("button", { name: "Next" }))
}

const rowRequest: SessionRequest = { mode: "row", script: "hiragana" }

test("clearing a hiragana row all-correct advances rowsCleared and reports 'Row cleared'", async () => {
  const { user, store } = renderWithProviders(
    <QuizSession request={rowRequest} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: freshKanaState() } },
  )

  // Row 0 is the vowels: あ い う え お
  await answerChoice(user, "あ", "a")
  await answerChoice(user, "い", "i")
  await answerChoice(user, "う", "u")
  await answerChoice(user, "え", "e")
  await answerChoice(user, "お", "o")

  expect(screen.getByText(/row cleared/i)).toBeInTheDocument()
  const state = store.getState().kana
  expect(state.rowsCleared.hiragana).toBe(1)
  expect(state.proficiency["h-a"]).toBe(1)
})

test("a wrong answer fails the row: rowsCleared stays 0 and a retry is offered", async () => {
  const { user, store } = renderWithProviders(
    <QuizSession request={rowRequest} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: freshKanaState() } },
  )

  // Answer あ WRONG by clicking any choice that is not the correct "a".
  // Distractors are drawn randomly from the whole script, so we must NOT
  // hardcode a specific wrong label — pick whichever wrong option rendered.
  expect(screen.getByText("あ")).toBeInTheDocument()
  const wrongOption = screen
    .getAllByRole("button")
    .find(b => b.classList.contains("choice-btn") && b.textContent !== "a")
  if (!wrongOption) throw new Error("expected a wrong choice option to render")
  await user.click(wrongOption)
  await user.click(screen.getByRole("button", { name: "Next" }))
  await answerChoice(user, "い", "i")
  await answerChoice(user, "う", "u")
  await answerChoice(user, "え", "e")
  await answerChoice(user, "お", "o")

  expect(screen.getByText(/keep going/i)).toBeInTheDocument()
  expect(screen.getByRole("button", { name: /try this row again/i })).toBeInTheDocument()
  expect(store.getState().kana.rowsCleared.hiragana).toBe(0)
  // Atomic row: a failed row credits NO proficiency, even for the kana answered right.
  expect(store.getState().kana.proficiency).toEqual({})
})

test("ending a row session early credits no proficiency and does not clear the row", async () => {
  const { user, store } = renderWithProviders(
    <QuizSession request={rowRequest} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: freshKanaState() } },
  )

  // Answer あ correctly, then bail out before finishing the row.
  await answerChoice(user, "あ", "a")
  await user.click(screen.getByRole("button", { name: /end session/i }))

  expect(store.getState().kana.proficiency).toEqual({})
  expect(store.getState().kana.rowsCleared.hiragana).toBe(0)
})

// A review-ready state: all hiragana mastered EXCEPT h-a and h-i, all rows cleared.
const reviewReadyState = (atomicReview: boolean): KanaState => ({
  proficiency: Object.fromEntries(
    HIRAGANA.filter(k => k.id !== "h-a" && k.id !== "h-i").map(k => [k.id, 3]),
  ),
  rowsCleared: { hiragana: 11, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
  atomicReview,
})

const reviewRequest: SessionRequest = { mode: "review", script: "hiragana" }

// The review pool is exactly [h-a, h-i]; answer whichever renders first.
const ROMAJI: Record<string, string> = { あ: "a", い: "i" }
const answerFirstCorrectly = async (
  user: ReturnType<typeof renderWithProviders>["user"],
) => {
  const char = document.querySelector(".prompt")?.textContent ?? ""
  await user.click(screen.getByRole("button", { name: ROMAJI[char] }))
  await user.click(screen.getByRole("button", { name: "Next" }))
}

test("review with atomic toggle OFF credits a correct answer even if ended early", async () => {
  const { user, store } = renderWithProviders(
    <QuizSession request={reviewRequest} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: reviewReadyState(false) } },
  )

  await answerFirstCorrectly(user)
  await user.click(screen.getByRole("button", { name: /end session/i }))

  const { proficiency } = store.getState().kana
  expect((proficiency["h-a"] ?? 0) + (proficiency["h-i"] ?? 0)).toBe(1)
})

test("review with atomic toggle ON credits nothing when ended early", async () => {
  const { user, store } = renderWithProviders(
    <QuizSession request={reviewRequest} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: reviewReadyState(true) } },
  )

  await answerFirstCorrectly(user)
  await user.click(screen.getByRole("button", { name: /end session/i }))

  const { proficiency } = store.getState().kana
  expect((proficiency["h-a"] ?? 0) + (proficiency["h-i"] ?? 0)).toBe(0)
})

test("practice mode with typing renders a typing input", () => {
  const practice: SessionRequest = { mode: "practice", scope: "hiragana", questionType: "typing" }
  renderWithProviders(
    <QuizSession request={practice} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: freshKanaState() } },
  )
  expect(screen.getByPlaceholderText(/type romaji/i)).toBeInTheDocument()
})
