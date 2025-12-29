
"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FocusTimer } from "@/components/focus-timer"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state"
import { Label } from "@/components/ui/label"

export default function FocusPage() {
  const exam = useDashboardState((state) => state.exam)
  const subjects = exams[exam as keyof typeof exams] || []
  const [selectedSubject, setSelectedSubject] = useState(subjects[0] || "")

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4 md:gap-8 md:p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Focus Zone</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="subject">Select Subject</Label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger id="subject" className="w-full">
                <SelectValue placeholder="Select a subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <FocusTimer />
        </CardContent>
      </Card>
    </main>
  )
}
