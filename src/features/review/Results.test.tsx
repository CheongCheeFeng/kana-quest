import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Results } from "./Results"

test("a failed row shows a retry button that fires onRetry", async () => {
  const onRetry = vi.fn()
  const onDone = vi.fn()
  render(
    <Results correct={3} total={5} outcome="failed" onDone={onDone} onRetry={onRetry} />,
  )
  expect(screen.getByText(/keep going/i)).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: /try this row again/i }))
  expect(onRetry).toHaveBeenCalledOnce()
})

test("a passed row congratulates and offers back to dashboard", () => {
  render(<Results correct={5} total={5} outcome="passed" onDone={vi.fn()} />)
  expect(screen.getByText(/row cleared/i)).toBeInTheDocument()
  expect(screen.getByRole("button", { name: /back to dashboard/i })).toBeInTheDocument()
})
