import type { RootState } from "../app/store"

const STORAGE_KEY = "kanaquest.v1"

/** Load persisted state to seed the store. Returns undefined if absent/corrupt. */
export const loadState = (): Partial<RootState> | undefined => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return undefined
    return JSON.parse(raw) as Partial<RootState>
  } catch {
    // Corrupt or unavailable storage — start fresh rather than crash.
    return undefined
  }
}

/** Persist the kana slice to localStorage. Ignores quota/serialization errors. */
export const saveState = (state: RootState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ kana: state.kana }))
  } catch {
    // Best-effort persistence; ignore failures (e.g. storage full/blocked).
  }
}
