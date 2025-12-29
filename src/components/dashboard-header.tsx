"use client"

import { LogOut, Shield } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAuth, useUser } from "@/firebase/auth/use-user"
import { useRouter } from "next/navigation"

export function DashboardHeader() {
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
        <div className="mr-4 flex">
          <a className="mr-6 flex items-center space-x-2" href="/dashboard">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold">CipherShield</span>
          </a>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <p className="hidden text-sm text-muted-foreground sm:block">
            {user ? `Welcome, ${user.email}` : ""}
          </p>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
