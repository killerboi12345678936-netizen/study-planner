"use client"

import { useState } from "react"
import { useForm, useFieldArray, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Wand2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state"
import { generatePlan, type PlannerOutput } from "@/ai/flows/planner"

const formSchema = z.object({
  subjects: z.array(
    z.object({
      name: z.string(),
      grade: z.coerce
        .number()
        .min(0, "Min 0")
        .max(100, "Max 100")
        .default(70),
    })
  ),
})

type FormData = z.infer<typeof formSchema>

export default function PlannerPage() {
  const exam = useDashboardState((state) => state.exam)
  const subjectsForExam = exams[exam as keyof typeof exams]
  const [isLoading, setIsLoading] = useState(false)
  const [plan, setPlan] = useState<PlannerOutput | null>(null)

  const methods = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subjects: subjectsForExam.map((subject) => ({
        name: subject,
        grade: 70,
      })),
    },
  })

  const { fields } = useFieldArray({
    control: methods.control,
    name: "subjects",
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    setPlan(null)
    try {
      const result = await generatePlan(data)
      setPlan(result)
    } catch (error) {
      console.error("Failed to generate plan:", error)
      // You could show a toast notification here
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>Personalize Your Study Plan</CardTitle>
                <CardDescription>
                  Enter your most recent exam scores (out of 100) for each
                  subject. Our AI will identify your weak areas and generate a
                  custom timetable.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-2 gap-4 items-center">
                    <Label htmlFor={`subjects.${index}.grade`} className="text-right">
                      {field.name}
                    </Label>
                    <Input
                      id={`subjects.${index}.grade`}
                      type="number"
                      max={100}
                      min={0}
                      {...methods.register(`subjects.${index}.grade`)}
                      className="w-full"
                    />
                    {methods.formState.errors.subjects?.[index]?.grade && (
                      <p className="text-red-500 text-sm col-span-2 text-right">
                        {methods.formState.errors.subjects[index]?.grade?.message}
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Generate Plan
                </Button>
              </CardFooter>
            </Card>
          </form>
        </FormProvider>
        <Card>
          <CardHeader>
            <CardTitle>Your AI-Generated Timetable</CardTitle>
            <CardDescription>
              Here is your personalized weekly study schedule. It prioritizes
              your weaker subjects.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {plan && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Weakest Subjects:</h3>
                  <p className="text-sm text-muted-foreground">
                    {plan.weakestSubjects.join(", ")}
                  </p>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Day</TableHead>
                      <TableHead>Morning (9am-12pm)</TableHead>
                      <TableHead>Afternoon (2pm-5pm)</TableHead>
                      <TableHead>Evening (7pm-9pm)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(plan.timetable).map(([day, slots]) => (
                      <TableRow key={day}>
                        <TableCell className="font-medium capitalize">{day}</TableCell>
                        <TableCell>{slots.morning || "Break"}</TableCell>
                        <TableCell>{slots.afternoon || "Break"}</TableCell>
                        <TableCell>{slots.evening || "Break"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            {!plan && !isLoading && (
              <div className="flex flex-col items-center justify-center h-48 text-center bg-muted/50 rounded-lg">
                <p className="text-muted-foreground">
                  Your personalized timetable will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
