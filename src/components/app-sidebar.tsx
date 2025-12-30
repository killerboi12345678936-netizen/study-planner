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
  Code,
} from "lucide-react"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state.tsx"
import { useAuth } from "@/firebase"
import { useRouter, usePathname } from "next/navigation"
import { Label } from "./ui/label"
import { Input } from "./ui/input"

export function AppSidebar() {
  const {
    exam,
    setExam,
    firstLanguage,
    setFirstLanguage,
    secondLanguage,
    setSecondLanguage,
  } = useDashboardState((state) => ({
    exam: state.exam,
    setExam: state.setExam,
    firstLanguage: state.firstLanguage,
    setFirstLanguage: state.setFirstLanguage,
    secondLanguage: state.secondLanguage,
    setSecondLanguage: state.setSecondLanguage,
  }))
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
        <div className="p-2 space-y-4">
          <div>
            <Label className="text-sm font-medium text-muted-foreground">
              Exam Mode
            </Label>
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
          {exam === "10th Board" && (
            <div className="space-y-2 border-t border-sidebar-border pt-4">
               <div>
                <Label htmlFor="first-lang" className="text-sm font-medium text-muted-foreground">First Language</Label>
                <Input id="first-lang" value={firstLanguage} onChange={(e) => setFirstLanguage(e.target.value)} className="mt-1 bg-background/20 h-9" />
              </div>
              <div>
                <Label htmlFor="second-lang" className="text-sm font-medium text-muted-foreground">Second Language</Label>
                <Input id="second-lang" value={secondLanguage} onChange={(e) => setSecondLanguage(e.target.value)} className="mt-1 bg-background/20 h-9" />
              </div>
            </div>
          )}
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/dashboard">
              <SidebarMenuButton
                tooltip="Dashboard"
                isActive={pathname === "/dashboard"}
              >
                <Home />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/planner">
              <SidebarMenuButton
                tooltip="AI Planner"
                isActive={pathname === "/planner"}
              >
                <CalendarDays />
                <span>AI Planner</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/focus">
              <SidebarMenuButton
                tooltip="Focus Zone"
                isActive={pathname === "/focus"}
              >
                <Timer />
                <span>Focus Zone</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/mock-test">
              <SidebarMenuButton
                tooltip="Mock Test"
                isActive={pathname === "/mock-test"}
              >
                <BookOpen />
                <span>Mock Test</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/weak-topics">
              <SidebarMenuButton
                tooltip="Weak Topics"
                isActive={pathname === "/weak-topics"}
              >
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
          <SidebarMenuItem>
            <Link href="/learn-coding">
              <SidebarMenuButton
                tooltip="Learn Coding"
                isActive={pathname === "/learn-coding"}
              >
                <Code />
                <span>Learn Coding</span>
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
