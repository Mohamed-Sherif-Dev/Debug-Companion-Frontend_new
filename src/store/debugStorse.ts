import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Severity = "critical" | "warning" | "info"
export type ErrorType = "React" | "Node.js" | "TypeScript" | "JavaScript" | "Python" | "CSS" | "Database" | "API" | "Unknown"

export type DebugEntry = {
  id: string
  sharedId: string  // ← غير من shareId لـ sharedId
  error: string
  language: ErrorType
  severity: Severity
  explanation: string
  cause: string
  solution: string
  fixedCode?: string
  originalCode?: string
  tags: string[]
  timestamp: string
}

type DebugStore = {
  history: DebugEntry[]
  addEntry: (entry: DebugEntry) => void
  removeEntry: (id: string) => void
  clearHistory: () => void
  getEntry: (shareId: string) => DebugEntry | undefined
}

export const useDebugStore = create<DebugStore>()(
  persist(
    (set, get) => ({
      history: [],
      addEntry: (entry) =>
        set({ history: [entry, ...get().history].slice(0, 50) }),
      removeEntry: (id) =>
        set({ history: get().history.filter((e) => e.id !== id) }),
      clearHistory: () => set({ history: [] }),
      getEntry: (sharedId) =>
        get().history.find((e) => e.sharedId === sharedId),
    }),
    { name: "debug-companion-history" }
  )
)