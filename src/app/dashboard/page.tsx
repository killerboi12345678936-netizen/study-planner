"use client"

import {
  Book,
  Flame,
  Zap,
  Target,
  LineChart,
  PieChart,
  PlusCircle,
  BookOpen,
  BedDouble,
  Cog,
  Timer,
  Menu,
} from "lucide-react"
import Link from "next/link"
import { useUser } from "@/firebase"
import { redirect } from "next/navigation"
import { useEffect } from "react"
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

import { StudyCard, QuickActionButton } from "@/components/dashboard-components"
import { exams, useDashboardState } from "@/hooks/use-dashboard-state"
import { useSidebar } from "@/components/ui/sidebar"

const subjectAllocation = [
  { name: "Physics", value: 40 },
  { name: "Chemistry", value: 30 },
  { name: "Math", value: 30 },
]

const COLORS = ["#0088FE", "#00C49F", "#FFBB28"]

export default function DashboardPage() {
  const { user, loading } = useUser()
  const exam = useDashboardState((state) => state.exam)
  const grades = useDashboardState((state) => state.grades)
  const { toggleSidebar } = useSidebar()
  const mockTestScores = useDashboardState((state) => state.mockTestScores)
  const streak = useDashboardState((state) => state.streak)
  const checkStreak = useDashboardState((state) => state.checkStreak)
  const getWeeklyStudyData = useDashboardState(state => state.getWeeklyStudyData)

  useEffect(() => {
    if (!loading && !user) {
      redirect("/")
    }
  }, [user, loading])

  useEffect(() => {
    checkStreak()
  }, [checkStreak])
  
  const studyData = getWeeklyStudyData()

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

  const averageMockScore =
    mockTestScores.length > 0
      ? Math.round(
          mockTestScores.reduce((a, b) => a + b, 0) / mockTestScores.length
        )
      : 0

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between md:hidden">
        <h1 className="text-lg font-semibold">
          Welcome, {user?.displayName || user?.email?.split("@")[0] || "Student"}
          !
        </h1>
        <button onClick={toggleSidebar} className="p-2">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Row 1: Progress Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {subjects.map((subject) => (
          <StudyCard
            key={subject}
            title={subject}
            progress={grades[subject] || 0}
            icon={<Book className="h-4 w-4 text-muted-foreground" />}
            footerText="Avg. Score"
          />
        ))}
        <StudyCard
          title="Streak"
          value={`${streak} Day${streak === 1 ? "" : "s"}`}
          footerText="Keep it up!"
          icon={<Flame className="h-4 w-4 text-muted-foreground" />}
        />
        <StudyCard
          title="Mock Scores"
          value={`${averageMockScore}%`}
          footerText={
            mockTestScores.length > 0
              ? `Based on ${mockTestScores.length} tests`
              : "No tests taken"
          }
          icon={<Target className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Row 2: Quick Log Buttons */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Link href="/focus" className="w-full h-full">
          <QuickActionButton
            label="Log Slot"
            icon={<Timer className="h-6 w-6" />}
          />
        </Link>
        <Link href="/weak-topics" className="w-full h-full">
          <QuickActionButton
            label="Practice"
            icon={<Zap className="h-6 w-6" />}
          />
        </Link>
        <QuickActionButton
          label="Add Notes"
          icon={<PlusCircle className="h-6 w-6" />}
        />
        <Link href="/mock-test" className="w-full h-full">
          <QuickActionButton
            label="Mock Test"
            icon={<BookOpen className="h-6 w-6" />}
          />
        </Link>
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
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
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
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
