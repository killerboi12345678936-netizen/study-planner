"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw } from "lucide-react"
import { useDashboardState } from "@/hooks/use-dashboard-state"
import { useToast } from "@/hooks/use-toast"

const FOCUS_DURATION = 25 * 60 // 25 minutes

export function FocusTimer() {
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION)
  const [isActive, setIsActive] = useState(false)
  const completeFocusSession = useDashboardState(
    (state) => state.completeFocusSession
  )
  const { toast } = useToast()

  const handleSessionCompletion = useCallback(() => {
    completeFocusSession()
    toast({
      title: "Session Complete!",
      description: "Great job! Your focus session has been logged and your streak is updated.",
    })
    // Reset for next session
    setIsActive(false)
    setTimeLeft(FOCUS_DURATION)
  }, [completeFocusSession, toast])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleSessionCompletion()
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [isActive, timeLeft, handleSessionCompletion])

  const toggleTimer = () => {
    setIsActive(!isActive)
  }

  const resetTimer = useCallback(() => {
    setIsActive(false)
    setTimeLeft(FOCUS_DURATION)
  }, [])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`
  }

  const progress = ((FOCUS_DURATION - timeLeft) / FOCUS_DURATION) * 100
  const circumference = 2 * Math.PI * 140
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative h-72 w-72">
        <svg className="h-full w-full" viewBox="0 0 300 300">
          {/* Background Circle */}
          <circle
            cx="150"
            cy="150"
            r="140"
            stroke="hsl(var(--border))"
            strokeWidth="15"
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx="150"
            cy="150"
            r="140"
            stroke="hsl(var(--primary))"
            strokeWidth="15"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 150 150)"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-6xl font-bold tabular-nums text-foreground">
            {formatTime(timeLeft)}
          </p>
          <p className="text-muted-foreground">Minutes Remaining</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button onClick={toggleTimer} size="lg" className="w-32">
          {isActive ? (
            <>
              <Pause className="mr-2 h-5 w-5" /> Pause
            </>
          ) : (
            <>
              <Play className="mr-2 h-5 w-5" /> Start
            </>
          )}
        </Button>
        <Button onClick={resetTimer} variant="outline" size="icon">
          <RotateCcw className="h-5 w-5" />
          <span className="sr-only">Reset Timer</span>
        </Button>
      </div>
    </div>
  )
}
