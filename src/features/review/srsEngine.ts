// The spaced-repetition core. Pure functions only — no React, no Redux, no
// Date.now(). Time always comes in as a `now` argument so behavior is fully
// testable and deterministic.

import type { KanaChar } from "../kana/kanaData"

export type Box = 1 | 2 | 3 | 4 | 5

export type ReviewItem = {
  id: string
  box: Box
  /** Epoch ms when this item next becomes due for review. */
  dueAt: number
  totalCorrect: number
  totalWrong: number
  introducedAt: number
}

export type Stage = "choice" | "typing"

export const MAX_BOX: Box = 5

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

/** How long each Leitner box waits before the item is due again. */
export const INTERVALS_MS: Record<Box, number> = {
  1: 10 * MINUTE,
  2: 1 * DAY,
  3: 3 * DAY,
  4: 7 * DAY,
  5: 21 * DAY,
}

/** Boxes 1–2 are quizzed as multiple choice; box 3+ graduates to typing. */
const TYPING_THRESHOLD: Box = 3

export const stageForBox = (box: Box): Stage =>
  box >= TYPING_THRESHOLD ? "typing" : "choice"

/** A brand-new item: box 1, due immediately. */
export const createReviewItem = (id: string, now: number): ReviewItem => ({
  id,
  box: 1,
  dueAt: now,
  totalCorrect: 0,
  totalWrong: 0,
  introducedAt: now,
})

/**
 * Grade a review. Correct → promote one box (capped at MAX_BOX). Wrong →
 * demote straight back to box 1. Either way, schedule the next review.
 */
export const gradeAnswer = (
  item: ReviewItem,
  correct: boolean,
  now: number,
): ReviewItem => {
  const box: Box = correct ? (Math.min(item.box + 1, MAX_BOX) as Box) : 1
  return {
    ...item,
    box,
    dueAt: now + INTERVALS_MS[box],
    totalCorrect: item.totalCorrect + (correct ? 1 : 0),
    totalWrong: item.totalWrong + (correct ? 0 : 1),
  }
}

/** Current Leitner box for a kana, or 0 if it hasn't been introduced yet. */
export const boxOf = (items: Record<string, ReviewItem>, id: string): number =>
  id in items ? items[id].box : 0

/** Introduced items that are due now, earliest-due first. */
export const getDueItems = (
  items: Record<string, ReviewItem>,
  now: number,
): ReviewItem[] =>
  Object.values(items)
    .filter(item => item.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)

/** The next `count` kana that haven't been introduced yet, in learning order. */
export const pickNewItems = (
  allKana: KanaChar[],
  items: Record<string, ReviewItem>,
  count: number,
): KanaChar[] => {
  if (count <= 0) return []
  return allKana.filter(kana => !(kana.id in items)).slice(0, count)
}

export type SessionSettings = {
  newPerSession: number
  sessionSize: number
}

export type SessionPlan = {
  due: ReviewItem[]
  newItems: KanaChar[]
}

/** Build a study session: due reviews (capped) plus a few new kana (capped). */
export const buildSession = (
  allKana: KanaChar[],
  items: Record<string, ReviewItem>,
  settings: SessionSettings,
  now: number,
): SessionPlan => ({
  due: getDueItems(items, now).slice(0, settings.sessionSize),
  newItems: pickNewItems(allKana, items, settings.newPerSession),
})

export const normalizeAnswer = (input: string): string =>
  input.trim().toLowerCase()

/** True if `input` matches the kana's canonical romaji or any accepted variant. */
export const isAnswerCorrect = (kana: KanaChar, input: string): boolean => {
  const answer = normalizeAnswer(input)
  return answer === kana.romaji || (kana.alt?.includes(answer) ?? false)
}

const shuffle = <T>(arr: T[], rng: () => number): T[] => {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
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
