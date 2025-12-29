"use client"

import {
  Book,
  Flame,
  Zap,
  Target,
  LineChart,
  PieChart,
  BedDouble,
  BookOpen,
  Timer,
  Menu,
  Wand2,
} from "lucide-react"
import Link from "next/link"
import { useUser } from "@/firebase"
import { redirect } from "next/navigation"
import { useEffect, useMemo } from "react"
import {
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
import { StableChartContainer } from "@/components/stable-chart-container"

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28bF4", "#F4A28B", "#8BF4A2"];

export default function DashboardPage() {
  const { user, loading } = useUser()
  const { exam, grades, mockTestScores, streak, checkStreak, getWeeklyStudyData, firstLanguage, secondLanguage } = useDashboardState(state => ({
    exam: state.exam,
    grades: state.grades,
    mockTestScores: state.mockTestScores,
    streak: state.streak,
    checkStreak: state.checkStreak,
    getWeeklyStudyData: state.getWeeklyStudyData,
    firstLanguage: state.firstLanguage,
    secondLanguage: state.secondLanguage,
  }));
  const { toggleSidebar } = useSidebar()

  useEffect(() => {
    if (!loading && !user) {
      redirect("/")
    }
  }, [user, loading])

  useEffect(() => {
    checkStreak()
  }, [checkStreak])
  
  const studyData = getWeeklyStudyData()

  const subjects = useMemo(() => {
    if (exam === '10th Board') {
      return exams['10th Board'].map(s => {
        if (s === 'First Language') return firstLanguage;
        if (s === 'Second Language') return secondLanguage;
        return s;
      });
    }
    return exams[exam as keyof typeof exams] || [];
  }, [exam, firstLanguage, secondLanguage]);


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

  // Calculate overall average mock score
  const allScores = Object.values(mockTestScores).flat()
  const averageMockScore =
    allScores.length > 0
      ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
      : 0
  
  // Calculate subject allocation based on average mock scores
  const subjectAllocation = useMemo(() => {
    const allocation = subjects.map(subject => {
      const scores = mockTestScores[subject] || []
      const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
      // We use the average score as the 'value' for the pie chart.
      // If no tests are taken, we can give it a small default value or 0.
      return { name: subject, value: avg || 1 } // use 1 to show all subjects even with 0 score
    })
    
    const totalValue = allocation.reduce((sum, item) => sum + item.value, 0)
    
    // If all values are 0 (or 1), distribute equally.
    if (totalValue === subjects.length) {
        return subjects.map(name => ({name, value: 100 / subjects.length}));
    }

    return allocation;

  }, [subjects, mockTestScores])


  return (
    <>
      <div className="flex items-center justify-between md:hidden mb-4">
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
            allScores.length > 0
              ? `Based on ${allScores.length} tests`
              : "No tests taken"
          }
          icon={<Target className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Row 2: Quick Log Buttons */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 mt-4">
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
        <Link href="/weak-topics" className="w-full h-full">
          <QuickActionButton
            label="AI Notes"
            icon={<Wand2 className="h-6 w-6" />}
          />
        </Link>
        <Link href="/mock-test" className="w-full h-full">
          <QuickActionButton
            label="Mock Test"
            icon={<BookOpen className="h-6 w-6" />}
          />
        </Link>
        <Link href="/habits" className="w-full h-full">
          <QuickActionButton
            label="Log Habits"
            icon={<BedDouble className="h-6 w-6" />}
          />
        </Link>
      </div>

      {/* Row 3: Live Analytics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5" /> Study Hours Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StableChartContainer>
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
            </StableChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" /> Subject Allocation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StableChartContainer>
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
            </StableChartContainer>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
