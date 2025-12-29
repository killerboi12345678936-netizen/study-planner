"use client"

import { create, useStore } from "zustand"
import { createContext, useContext, useRef, type ReactNode } from "react"
import type { StoreApi } from "zustand"
import { persist } from "zustand/middleware"
import { isToday, isYesterday, formatISO } from "date-fns"

export const exams = {
  JEE: ["Physics", "Chemistry", "Math"],
  NEET: ["Physics", "Chemistry", "Biology"],
  SSC: ["English", "Math", "Science", "Social"],
  "12th Board": ["English", "Physics", "Chemistry", "Math", "Computer Sci"],
  "10th Board": [
    "First Language",
    "Second Language",
    "English",
    "Math",
    "Physical Science",
    "Biological Science",
    "Social Studies",
  ],
}

interface DashboardState {
  exam: string
  setExam: (exam: string) => void
  grades: { [key: string]: number }
  setGrades: (grades: { [key: string]: number }) => void
  streak: number
  lastSessionDate: string | null
  checkStreak: () => void
  completeFocusSession: () => void
  mockTestScores: number[]
  addMockTestScore: (score: number) => void
}

const createDashboardStore = () =>
  create<DashboardState>()(
    persist(
      (set, get) => ({
        exam: "JEE",
        setExam: (exam) => set({ exam, grades: {} }), // Reset grades when exam changes
        grades: {},
        setGrades: (grades) =>
          set((state) => ({ grades: { ...state.grades, ...grades } })),
        
        // Streak Logic
        streak: 0,
        lastSessionDate: null,
        checkStreak: () => {
          const { lastSessionDate } = get()
          if (!lastSessionDate) {
            set({ streak: 0 })
            return
          }
          const lastDate = new Date(lastSessionDate)
          if (!isToday(lastDate) && !isYesterday(lastDate)) {
            set({ streak: 0 })
          }
        },
        completeFocusSession: () => {
          const { lastSessionDate, streak } = get()
          const today = new Date()
          const todayISO = formatISO(today, { representation: "date" })

          if (lastSessionDate) {
            const lastDate = new Date(lastSessionDate)
            if (!isToday(lastDate)) {
              if(isYesterday(lastDate)) {
                set({ streak: streak + 1, lastSessionDate: todayISO })
              } else {
                set({ streak: 1, lastSessionDate: todayISO })
              }
            }
          } else {
            // First session ever
            set({ streak: 1, lastSessionDate: todayISO })
          }
        },

        // Mock Test Logic
        mockTestScores: [],
        addMockTestScore: (score) => {
            set((state) => ({ mockTestScores: [...state.mockTestScores, score]}))
        }
      }),
      {
        name: "dashboard-storage",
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

  return useStore(dashboardStateStore, selector)
}
