// AppStoreContext — shared state provider so all panes see the same store instance.
//
// Usage:
//   - In the app: wrap <AppLayout /> in <AppStoreProvider> (done in App.tsx)
//   - In components: call useStore() instead of useAppStore() directly
//   - In integration tests: components rendered without the provider fall back to
//     calling useAppStore() independently — vi.spyOn(storeModule, 'useAppStore') still works
//     because this hook always calls useAppStore() and only substitutes the context value on top.

import React, { createContext, useContext } from 'react'
import { useAppStore } from './useAppStore'
import type { AppStore } from './useAppStore'

const AppStoreContext = createContext<AppStore | null>(null)

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const store = useAppStore()
  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>
}

/**
 * Hook for components to read shared store state.
 *
 * Always calls useAppStore() to satisfy the Rules of Hooks (constant call count).
 * When AppStoreProvider is present, returns the shared context store instead of the local one.
 * When no provider is present (integration tests rendering in isolation), returns the local one.
 */
export function useStore(): AppStore {
  // Always call hooks unconditionally (Rules of Hooks)
  const localStore = useAppStore()
  const ctx = useContext(AppStoreContext)
  // Context wins when provider is present; otherwise use local instance (integration tests)
  return ctx ?? localStore
}
