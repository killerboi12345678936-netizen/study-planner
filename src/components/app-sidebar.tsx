"use client"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Home,
  Target,
  LogOut,
  CalendarDays,
  Timer,
  BookOpen,
  HeartPulse,
  BrainCircuit,
} from "lucide-react"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state.tsx"
import { useAuth } from "@/firebase"
import { useRouter, usePathname } from "next/navigation"

export function AppSidebar() {
  const exam = useDashboardState((state) => state.exam)
  const setExam = useDashboardState((state) => state.setExam)
  const auth = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push("/")
    }
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">StudyDash</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <div className="p-2">
          <label className="text-sm font-medium text-muted-foreground">
            Exam Mode
          </label>
          <Select value={exam} onValueChange={setExam}>
            <SelectTrigger className="w-full mt-1">
              <SelectValue placeholder="Select Exam" />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(exams).map((examKey) => (
                <SelectItem key={examKey} value={examKey}>
                  {examKey}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/dashboard">
              <SidebarMenuButton tooltip="Dashboard" isActive={pathname === "/dashboard"}>
                <Home />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <Link href="/planner">
              <SidebarMenuButton tooltip="AI Planner" isActive={pathname === "/planner"}>
                <CalendarDays />
                <span>AI Planner</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <Link href="/focus">
              <SidebarMenuButton tooltip="Focus Zone" isActive={pathname === "/focus"}>
                <Timer />
                <span>Focus Zone</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/mock-test">
              <SidebarMenuButton tooltip="Mock Test" isActive={pathname === "/mock-test"}>
                <BookOpen />
                <span>Mock Test</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/weak-topics">
              <SidebarMenuButton tooltip="Weak Topics" isActive={pathname === "/weak-topics"}>
                <Target />
                <span>Weak Topics</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/habits">
              <SidebarMenuButton tooltip="Habits" isActive={pathname === "/habits"}>
                <HeartPulse />
                <span>Habits</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Logout" onClick={handleLogout}>
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
