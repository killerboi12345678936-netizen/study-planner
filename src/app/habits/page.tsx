
"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useDashboardState } from "@/hooks/use-dashboard-state"
import { format } from "date-fns"

const quotes = [
    "The secret of getting ahead is getting started.",
    "The only way to do great work is to love what you do.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "Believe you can and you're halfway there.",
    "The expert in anything was once a beginner.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "Don't watch the clock; do what it does. Keep going.",
    "The harder I work, the luckier I get.",
    "It does not matter how slowly you go as long as you do not stop.",
    "Strive for progress, not perfection."
]

export default function HabitsPage() {
  const { goodHabit, badHabit, setGoodHabit, setBadHabit } = useDashboardState(
    (state) => ({
      goodHabit: state.goodHabit,
      badHabit: state.badHabit,
      setGoodHabit: state.setGoodHabit,
      setBadHabit: state.setBadHabit,
    })
  )

  const [currentMonth] = useState(format(new Date(), "MMMM yyyy"))
  const [currentQuote, setCurrentQuote] = useState("")
  const [goodHabitInput, setGoodHabitInput] = useState(goodHabit?.[currentMonth] || "")
  const [badHabitInput, setBadHabitInput] = useState(badHabit?.[currentMonth] || "")

  useEffect(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    )
    setCurrentQuote(quotes[dayOfYear % quotes.length])
  }, [])
  
  useEffect(() => {
    setGoodHabitInput(goodHabit?.[currentMonth] || "")
  }, [goodHabit, currentMonth])

  useEffect(() => {
    setBadHabitInput(badHabit?.[currentMonth] || "")
  }, [badHabit, currentMonth])


  const handleSave = () => {
    setGoodHabit(currentMonth, goodHabitInput)
    setBadHabit(currentMonth, badHabitInput)
  }

  return (
    <main className="flex flex-1 flex-col items-center gap-8 p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle>Quote of the Day</CardTitle>
        </CardHeader>
        <CardContent>
          <blockquote className="border-l-4 border-primary pl-4 italic text-lg">
            {currentQuote}
          </blockquote>
        </CardContent>
      </Card>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Monthly Habit Goals</CardTitle>
          <CardDescription>
            Set one good habit to build and one bad habit to break for{" "}
            <span className="font-semibold text-primary">{currentMonth}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="good-habit" className="text-green-500">
              Good Habit to Learn
            </Label>
            <Input
              id="good-habit"
              placeholder="e.g., 'Study for 2 hours without distractions'"
              value={goodHabitInput}
              onChange={(e) => setGoodHabitInput(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bad-habit" className="text-red-500">
              Bad Habit to Forget
            </Label>
            <Input
              id="bad-habit"
              placeholder="e.g., 'Stop procrastinating on difficult subjects'"
              value={badHabitInput}
              onChange={(e) => setBadHabitInput(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSave} className="w-full">
            Save Habits for {currentMonth}
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
