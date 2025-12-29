"use client"

import { LogOut, Shield } from "lucide-react"

import { logout } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { useUser } from "@/firebase/auth/use-user"

export function DashboardHeader() {
  const { user } = useUser()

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
          <form action={logout}>
            <Button variant="outline" size="sm">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}