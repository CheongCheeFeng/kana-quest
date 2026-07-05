// The learning core. Pure functions only — no React, no Redux. Time and
// randomness are injected (rng defaults to Math.random) so behavior is testable.

import type { KanaChar, Script } from "../kana/kanaData"
import { ALL_KANA, HIRAGANA, KATAKANA, rowsForScript } from "../kana/kanaData"

export type QuestionType = "choice" | "typing"
export type ScriptStage = "learn" | "review" | "done"

/** Correct answers needed to master a kana. */
export const MASTERY_THRESHOLD = 3
/** How many kana a review session draws. */
export const REVIEW_SIZE = 10

const scriptKana = (script: Script): KanaChar[] =>
  script === "hiragana" ? HIRAGANA : KATAKANA

export const totalRows = (script: Script): number => rowsForScript(script).length

export const isMastered = (
  proficiency: Record<string, number>,
  id: string,
): boolean => (proficiency[id] ?? 0) >= MASTERY_THRESHOLD

export const masteredCount = (
  proficiency: Record<string, number>,
  kana: KanaChar[],
): number => kana.filter(k => isMastered(proficiency, k.id)).length

/** True only when every one of the 92 kana is mastered. */
export const allMastered = (proficiency: Record<string, number>): boolean =>
  ALL_KANA.every(k => isMastered(proficiency, k.id))

/** Kana of the row the learner is currently on (index === rowsCleared). */
export const currentRowKana = (
  script: Script,
  rowsCleared: number,
): KanaChar[] => rowsForScript(script)[rowsCleared]?.kana ?? []

/** Non-mastered kana of a script — the review pool. */
export const reviewPool = (
  script: Script,
  proficiency: Record<string, number>,
): KanaChar[] => scriptKana(script).filter(k => !isMastered(proficiency, k.id))

export const scriptStage = (
  script: Script,
  rowsCleared: number,
  proficiency: Record<string, number>,
): ScriptStage => {
  if (rowsCleared < totalRows(script)) return "learn"
  return reviewPool(script, proficiency).length > 0 ? "review" : "done"
}

const shuffle = <T>(arr: T[], rng: () => number): T[] => {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Up to `size` random kana from a pool. rng injectable for tests. */
export const pickReview = (
  pool: KanaChar[],
  size: number,
  rng: () => number = Math.random,
): KanaChar[] => shuffle(pool, rng).slice(0, Math.max(0, size))

export const normalizeAnswer = (input: string): string =>
  input.trim().toLowerCase()

/** True if `input` matches the kana's canonical romaji or any accepted variant. */
export const isAnswerCorrect = (kana: KanaChar, input: string): boolean => {
  const answer = normalizeAnswer(input)
  return answer === kana.romaji || (kana.alt?.includes(answer) ?? false)
}

/**
 * Build `n` multiple-choice options: the correct romaji plus distinct
 * distractors drawn from `pool`, shuffled. `rng` is injectable for tests.
 */
export const makeChoiceOptions = (
  correct: string,
  pool: string[],
  n: number,
  rng: () => number = Math.random,
): string[] => {
  const distractors = shuffle(
    pool.filter(romaji => romaji !== correct),
    rng,
  ).slice(0, Math.max(0, n - 1))
  return shuffle([correct, ...distractors], rng)
}
