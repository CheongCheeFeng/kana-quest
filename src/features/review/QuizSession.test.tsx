import { screen } from "@testing-library/react"
import { renderWithProviders } from "../../utils/test-utils"
import type { KanaState } from "../kana/kanaSlice"
import { QuizSession } from "./QuizSession"
import type { SessionRequest } from "./QuizSession"

const freshKanaState = (): KanaState => ({
  items: {},
  settings: { newPerSession: 5, sessionSize: 20 },
  proficiency: {},
  rowsCleared: { hiragana: 0, katakana: 0 },
  streak: 0,
  lastStudiedDay: null,
  reviewsAnswered: 0,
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
})

test("practice mode with typing renders a typing input", () => {
  const practice: SessionRequest = { mode: "practice", scope: "hiragana", questionType: "typing" }
  renderWithProviders(
    <QuizSession request={practice} onExit={vi.fn()} onRetry={vi.fn()} />,
    { preloadedState: { kana: freshKanaState() } },
  )
  expect(screen.getByPlaceholderText(/type romaji/i)).toBeInTheDocument()
})
