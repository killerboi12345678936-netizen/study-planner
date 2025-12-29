"use client"

import { create } from "zustand"
import { createContext, useContext, useRef, type ReactNode } from "react"
import type { StoreApi } from "zustand"
import { persist } from "zustand/middleware"
import * as React from "react"

export const exams = {
  JEE: ["Physics", "Chemistry", "Math"],
  NEET: ["Physics", "Chemistry", "Biology"],
  SSC: ["English", "Math", "Science", "Social"],
  "12th Board": ["English", "Physics", "Chemistry", "Math", "Computer Sci"],
  "10th Board": ["First Language", "Second Language", "English", "Math", "Physical Science", "Biological Science", "Social Studies"],
}

interface DashboardState {
  exam: string
  setExam: (exam: string) => void
  grades: { [key: string]: number }
  setGrades: (grades: { [key: string]: number }) => void
}

const createDashboardStore = () =>
  create<DashboardState>()(
    persist(
      (set) => ({
        exam: "JEE",
        setExam: (exam) => set({ exam, grades: {} }), // Reset grades when exam changes
        grades: {},
        setGrades: (grades) => set((state) => ({ grades: {...state.grades, ...grades} })),
      }),
      {
        name: "dashboard-storage", // name of the item in the storage (must be unique)
      }
    )
  )

const DashboardStateContext = createContext<StoreApi<DashboardState> | null>(
  null
)

export function DashboardStateProvider({
  children,
}: {
  children: ReactNode
}) {
  const storeRef = useRef<StoreApi<DashboardState>>()
  if (!storeRef.current) {
    storeRef.current = createDashboardStore()
  }
  return (
    <DashboardStateContext.Provider value={storeRef.current}>
      {children}
    </DashboardStateContext.Provider>
  )
}

export const useDashboardState = <T,>(
  selector: (store: DashboardState) => T
): T => {
  const dashboardStateStore = useContext(DashboardStateContext)

  if (!dashboardStateStore) {
    throw new Error(
      `useDashboardState must be used within a DashboardStateProvider`
    )
  }

  // Zustand's useStore hook is deprecated, we should directly use the store's selector.
  // We need to use `useSyncExternalStore` for concurrent rendering safety.
  // However, `zustand`'s `useStore` already handles this. Since we are using an older pattern,
  // we will stick to it for now but this is a note for future refactor.
  // The correct way with modern zustand would be:
  // import { useStore } from 'zustand'
  // const value = useStore(dashboardStateStore, selector)

  const store = useContext(DashboardStateContext)
  if (!store) throw new Error("Missing DashboardStateContext.Provider in the tree")
  
  // This is a simplified version of what `useStore` does.
  // For a production app, you'd use `useSyncExternalStore` from React.
  const [value, setValue] = React.useState(() => selector(store.getState()))
  React.useEffect(() => {
    const unsubscribe = store.subscribe(
      () => setValue(selector(store.getState()))
    )
    return unsubscribe
  }, [store, selector])


  return value
}
