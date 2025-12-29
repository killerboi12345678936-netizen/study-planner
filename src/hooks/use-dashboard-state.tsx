"use client"

import { create } from "zustand"
import { createContext, useContext, useRef, type ReactNode } from "react"
import type { StoreApi } from "zustand"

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
}

const createDashboardStore = () =>
  create<DashboardState>((set) => ({
    exam: "JEE",
    setExam: (exam) => set({ exam }),
  }))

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

  return dashboardStateStore(selector)
}
