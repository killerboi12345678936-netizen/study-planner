"use client"

import { LogOut, Menu, Shield } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useUser } from "@/firebase"
import { useRouter } from "next/navigation"
import { useAuth } from "@/firebase/auth/use-user"
import { useSidebar } from "./ui/sidebar"

export function DashboardHeader() {
  const { user } = useUser()
  const auth = useAuth()
  const router = useRouter()
  const { setOpenMobile } = useSidebar()

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push("/")
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
       <Button
          variant="outline"
          size="icon"
          className="sm:hidden"
          onClick={() => setOpenMobile(true)}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">
          Welcome,{" "}
          <span className="font-semibold text-primary">
            {user?.displayName || user?.email?.split("@")[0] || "Student"}!
          </span>
        </span>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  )
}
