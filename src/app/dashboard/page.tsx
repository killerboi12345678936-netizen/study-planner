"use client"

import { Activity, ShieldCheck, User, CreditCard } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DashboardHeader } from "@/components/dashboard-header"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useUser } from "@/firebase/auth/use-user"
import { redirect } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { user, loading } = useUser()

  useEffect(() => {
    if (!loading && !user) {
      redirect("/")
    }
  }, [user, loading])

  if (loading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <DashboardHeader />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Security Score</CardTitle>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">98%</div>
              <p className="text-xs text-muted-foreground">Excellent protection level</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+3</div>
              <p className="text-xs text-muted-foreground">New logins this week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Devices</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">Currently logged in</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profile</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Verified</div>
              <p className="text-xs text-muted-foreground">Account status</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>A log of recent security events on your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Activity className="mr-4 h-5 w-5 text-green-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Successful login from new device</p>
                  <p className="text-xs text-muted-foreground">Chrome on Windows 11 - 5 minutes ago</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center">
                <Activity className="mr-4 h-5 w-5 text-yellow-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Password change recommended</p>
                  <p className="text-xs text-muted-foreground">Security audit - 2 days ago</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center">
                <Activity className="mr-4 h-5 w-5 text-green-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium">2-Factor Authentication enabled</p>
                  <p className="text-xs text-muted-foreground">Initial setup - 1 week ago</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your account security features.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="2fa-switch" className="flex flex-col space-y-1">
                        <span>Two-Factor Authentication</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                            Add an extra layer of security to your account.
                        </span>
                    </Label>
                    <Switch id="2fa-switch" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="login-alerts-switch" className="flex flex-col space-y-1">
                        <span>Login Alerts</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                            Get notified about new logins.
                        </span>
                    </Label>
                    <Switch id="login-alerts-switch" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="data-encryption-switch" className="flex flex-col space-y-1">
                        <span>Data Encryption</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                            Your personal data is encrypted at rest.
                        </span>
                    </Label>
                    <Switch id="data-encryption-switch" checked disabled />
                </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}