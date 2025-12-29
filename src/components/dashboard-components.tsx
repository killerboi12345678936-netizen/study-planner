"use client"

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "./ui/button"

interface StudyCardProps {
  title: string
  icon: React.ReactNode
  progress?: number
  value?: string
  footerText: string
}

export function StudyCard({
  title,
  icon,
  progress,
  value,
  footerText,
}: StudyCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {progress !== undefined ? (
          <>
            <div className="text-2xl font-bold">{progress}%</div>
            <Progress value={progress} className="mt-2 h-2" />
          </>
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
      <CardFooter className="pt-0">
        <p className="text-xs text-muted-foreground">{footerText}</p>
      </CardFooter>
    </Card>
  )
}

interface QuickActionButtonProps extends React.ComponentProps<typeof Button> {
  label: string
  icon: React.ReactNode
}

export function QuickActionButton({ label, icon, ...props }: QuickActionButtonProps) {
  return (
    <Button
      variant="outline"
      className="flex h-24 flex-col items-center justify-center gap-2 text-sm w-full"
      {...props}
    >
      {icon}
      <span>{label}</span>
    </Button>
  )
}
