import { screen } from "@testing-library/react"
import { App } from "./App"
import { renderWithProviders } from "./utils/test-utils"

test("renders the dashboard with a study prompt by default", () => {
  renderWithProviders(<App />)

  expect(screen.getByText(/master hiragana/i)).toBeInTheDocument()
  // A fresh store has new kana available, so the study button is offered.
  expect(
    screen.getByRole("button", { name: /study \d+ card/i }),
  ).toBeInTheDocument()
})
