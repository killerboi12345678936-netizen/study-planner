"use client"

import { create } from "zustand"

export const exams = {
  JEE: ["Physics", "Chemistry", "Math"],
  NEET: ["Physics", "Chemistry", "Biology"],
  SSC: ["English", "Math", "Science", "Social"],
  "12th Board": ["English", "Physics", "Chemistry", "Math", "Computer Sci"],
  "10th Board": ["English", "Math", "Science", "Social", "2nd Language"],
}

interface DashboardState {
  exam: string
  setExam: (exam: string) => void
}

export const useDashboardState = create<DashboardState>((set) => ({
  exam: "JEE",
  setExam: (exam) => set({ exam }),
}))
