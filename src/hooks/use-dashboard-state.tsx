"use client"

import * as React from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  isToday,
  isYesterday,
  formatISO,
  subDays,
  format,
} from "date-fns"
import { useStore, type StoreApi } from "zustand"
import { createContext, useContext, useRef, type ReactNode } from "react"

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
  firstLanguage: string
  setFirstLanguage: (lang: string) => void
  secondLanguage: string
  setSecondLanguage: (lang: string) => void
  grades: { [key: string]: number }
  setGrades: (grades: { [key: string]: number }) => void
  streak: number
  lastSessionDate: string | null
  checkStreak: () => void
  completeFocusSession: (durationInSeconds: number) => void
  mockTestScores: { [subject: string]: number[] }
  addMockTestScore: (subject: string, score: number) => void
  studyHistory: Record<string, number> // Stores hours studied per day 'YYYY-MM-DD': hours
  getWeeklyStudyData: () => { name: string; hours: number }[]
  goodHabit: { [month: string]: string }
  badHabit: { [month: string]: string }
  setGoodHabit: (month: string, habit: string) => void
  setBadHabit: (month: string, habit: string) => void
}

const createDashboardStore = () =>
  create<DashboardState>()(
    persist(
      (set, get) => ({
        exam: "JEE",
        setExam: (exam) => set({ exam, grades: {} }), // Reset grades when exam changes
        firstLanguage: "Telugu",
        setFirstLanguage: (lang) => set({ firstLanguage: lang }),
        secondLanguage: "Hindi",
        setSecondLanguage: (lang) => set({ secondLanguage: lang }),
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
        
        studyHistory: {},
        getWeeklyStudyData: () => {
          const history = get().studyHistory
          const data = []
          for (let i = 6; i >= 0; i--) {
            const date = subDays(new Date(), i)
            const dateString = format(date, "yyyy-MM-dd")
            const dayName = format(date, "EEE") // Mon, Tue, etc.
            data.push({
              name: dayName,
              hours: history[dateString] || 0,
            })
          }
          return data
        },
        
        completeFocusSession: (durationInSeconds: number) => {
          const today = new Date()
          const todayISO = formatISO(today, { representation: "date" })
          
          // Streak logic
          const { lastSessionDate, streak } = get()
          if (lastSessionDate) {
            const lastDate = new Date(lastSessionDate)
            if (!isToday(lastDate)) {
              if (isYesterday(lastDate)) {
                set({ streak: streak + 1, lastSessionDate: todayISO })
              } else {
                set({ streak: 1, lastSessionDate: todayISO })
              }
            }
          } else {
            set({ streak: 1, lastSessionDate: todayISO })
          }

          // Study history logic
          const dateString = format(today, "yyyy-MM-dd")
          const hours = durationInSeconds / 3600
          const currentHistory = get().studyHistory
          const newHours = (currentHistory[dateString] || 0) + hours
          set({
            studyHistory: {
              ...currentHistory,
              [dateString]: newHours,
            },
          })
        },

        // Mock Test Logic
        mockTestScores: {},
        addMockTestScore: (subject, score) => {
          set((state) => {
            const existingScores = state.mockTestScores[subject] || []
            return {
              mockTestScores: {
                ...state.mockTestScores,
                [subject]: [...existingScores, score],
              },
            }
          })
        },

        // Habits
        goodHabit: {},
        badHabit: {},
        setGoodHabit: (month, habit) => set(state => ({ goodHabit: { ...state.goodHabit, [month]: habit }})),
        setBadHabit: (month, habit) => set(state => ({ badHabit: { ...state.badHabit, [month]: habit }})),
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
