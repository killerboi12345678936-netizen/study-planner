"use client"

import {
  Book,
  Flame,
  Zap,
  Target,
  LineChart,
  PieChart,
  Calendar,
  CheckCircle,
  PlusCircle,
  BookOpen,
  BarChart,
  BedDouble,
  Cog,
} from "lucide-react"

import { DashboardHeader } from "@/components/dashboard-header"
import { useUser } from "@/firebase"
import { redirect } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StudyCard, QuickActionButton } from "@/components/dashboard-components"
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const studyData = [
  { name: "Mon", hours: 2 },
  { name: "Tue", hours: 3 },
  { name: "Wed", hours: 4 },
  { name: "Thu", hours: 3.5 },
  { name: "Fri", hours: 5 },
  { name: "Sat", hours: 7 },
  { name: "Sun", hours: 6 },
]

const subjectAllocation = [
  { name: "Physics", value: 40 },
  { name: "Chemistry", value: 30 },
  { name: "Math", value: 30 },
]

const COLORS = ["#0088FE", "#00C49F", "#FFBB28"]

const exams = {
  JEE: ["Physics", "Chemistry", "Math"],
  NEET: ["Physics", "Chemistry", "Biology"],
  SSC: ["English", "Math", "Science", "Social"],
}

export default function DashboardPage() {
  const { user, loading } = useUser()
  const [exam, setExam] = useState("JEE")

  useEffect(() => {
    if (!loading && !user) {
      redirect("/")
    }
  }, [user, loading])

  if (loading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const subjects = exams[exam as keyof typeof exams]

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <DashboardHeader exam={exam} onExamChange={setExam} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {/* Row 1: Progress Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {subjects.map((subject, index) => (
            <StudyCard
              key={subject}
              title={subject}
              progress={45 + index * 10}
              icon={<Book className="h-4 w-4 text-muted-foreground" />}
              footerText="Syllabus Coverage"
            />
          ))}
          <StudyCard
            title="Sleep Tracker"
            value="6.8h"
            footerText="Avg vs 7h Goal"
            icon={<BedDouble className="h-4 w-4 text-muted-foreground" />}
          />
          <StudyCard
            title="Mock Scores"
            value="78%"
            footerText="Trending Up"
            icon={<Target className="h-4 w-4 text-muted-foreground" />}
          />
          <StudyCard
            title="Streak"
            value="5 Days"
            footerText="Keep it up!"
            icon={<Flame className="h-4 w-4 text-muted-foreground" />}
          />
        </div>

        {/* Row 2: Quick Log Buttons */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          <QuickActionButton
            label="Log Slot"
            icon={<CheckCircle className="h-6 w-6" />}
          />
          <QuickActionButton
            label="Practice"
            icon={<Zap className="h-6 w-6" />}
          />
          <QuickActionButton
            label="Add Notes"
            icon={<PlusCircle className="h-6 w-6" />}
          />
          <QuickActionButton
            label="Mock Test"
            icon={<BookOpen className="h-6 w-6" />}
          />
          <QuickActionButton
            label="Log Habits"
            icon={<BedDouble className="h-6 w-6" />}
          />
          <QuickActionButton
            label="Settings"
            icon={<Cog className="h-6 w-6" />}
          />
        </div>

        {/* Row 3: Live Analytics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" /> Study Hours Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsLineChart data={studyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" /> Subject Allocation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={subjectAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {subjectAllocation.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
