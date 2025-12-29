"use client"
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
  BookCopy,
  Target,
  Settings,
  Shield,
  LogOut,
} from "lucide-react"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state.tsx"
import { useAuth } from "@/firebase"
import { useRouter } from "next/navigation"

export function AppSidebar() {
  const exam = useDashboardState((state) => state.exam)
  const setExam = useDashboardState((state) => state.setExam)
  const auth = useAuth()
  const router = useRouter()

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
          <Shield className="h-6 w-6 text-primary" />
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
            <SidebarMenuButton tooltip="Dashboard" isActive>
              <Home />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Syllabus">
              <BookCopy />
              <span>Syllabus</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Weak Topics">
              <Target />
              <span>Weak Topics</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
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
