import type { Action, ThunkAction } from "@reduxjs/toolkit"
import { combineSlices, configureStore } from "@reduxjs/toolkit"
import { kanaSlice } from "../features/kana/kanaSlice"
import { loadState, saveState } from "../lib/persistence"

// `combineSlices` automatically combines the reducers using their
// `reducerPath`s (the slice `name`), so state lives under `state.kana`.
const rootReducer = combineSlices(kanaSlice)
// Infer the `RootState` type from the root reducer
export type RootState = ReturnType<typeof rootReducer>

// The store setup is wrapped in `makeStore` to allow reuse when setting up
// tests that need the same store config. Persistence is intentionally wired
// only around the exported singleton `store` below, not here, so tests stay
// isolated from localStorage.
export const makeStore = (preloadedState?: Partial<RootState>) => {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  })
}

export const store = makeStore(loadState())

// Persist on every change. State is small (≤ ~200 kana items), so serializing
// on each dispatch is cheap.
store.subscribe(() => {
  saveState(store.getState())
})

// Infer the type of `store`
export type AppStore = typeof store
// Infer the `AppDispatch` type from the store itself
export type AppDispatch = AppStore["dispatch"]
export type AppThunk<ThunkReturnType = void> = ThunkAction<
  ThunkReturnType,
  RootState,
  unknown,
  Action
>
