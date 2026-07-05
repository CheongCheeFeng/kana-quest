import { screen } from "@testing-library/react"
import { App } from "./App"
import { renderWithProviders } from "./utils/test-utils"

test("renders the dashboard with per-script learn buttons by default", () => {
  renderWithProviders(<App />)

  expect(screen.getByText(/master hiragana/i)).toBeInTheDocument()
  // Fresh store: hiragana card offers to learn the first row (あ い う え お).
  expect(
    screen.getByRole("button", { name: /learn あ い う え お/i }),
  ).toBeInTheDocument()
  // Free practice is locked until everything is mastered.
  expect(screen.getByText(/unlock once all 92/i)).toBeInTheDocument()
})
