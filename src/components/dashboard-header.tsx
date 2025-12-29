"use client"

import { LogOut, Shield, Flame, Timer, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useUser } from "@/firebase"
import { useRouter } from "next/navigation"
import { useAuth } from "@/firebase/auth/use-user"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DashboardHeaderProps {
  exam: string
  onExamChange: (exam: string) => void
}

export function DashboardHeader({ exam, onExamChange }: DashboardHeaderProps) {
  const { user } = useUser()
  const auth = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push("/")
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden flex-1 items-center md:flex">
          <a className="mr-6 flex items-center space-x-2" href="/dashboard">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold">StudyDash</span>
          </a>
          <div className="flex items-center gap-4 text-sm">
            <span>
              Welcome,{" "}
              <span className="font-semibold text-primary">
                {user?.displayName || user?.email?.split("@")[0] || "Student"}!
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Flame className="h-4 w-4 text-orange-500" />
              Streak: <span className="font-semibold">5 days</span>
            </span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2 md:space-x-4">
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-medium md:inline">Exam:</span>
            <Select value={exam} onValueChange={onExamChange}>
              <SelectTrigger className="w-[100px] h-9">
                <SelectValue placeholder="Select Exam" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="JEE">JEE</SelectItem>
                <SelectItem value="NEET">NEET</SelectItem>
                <SelectItem value="SSC">SSC</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
