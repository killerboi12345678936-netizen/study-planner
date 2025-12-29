"use client"

import { useState, useEffect } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
  schoolHours: z.object({
    start: z.string().min(1, "Required"),
    end: z.string().min(1, "Required"),
  }),
  syllabus: z
    .string()
    .min(50, "Please provide a reasonably detailed syllabus."),
})

type FormData = z.infer<typeof formSchema>

const timeOptions = Array.from({ length: 18 }, (_, i) => {
    const hour = i + 6; // 6am to 11pm
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    const period = hour < 12 ? 'AM' : 'PM';
    return `${displayHour}:00 ${period}`;
});


export default function PlannerPage() {
  const exam = useDashboardState((state) => state.exam)
  const grades = useDashboardState((state) => state.grades)
  const setGrades = useDashboardState((state) => state.setGrades)
  const [isLoading, setIsLoading] = useState(false)
  const [plan, setPlan] = useState<PlannerOutput | null>(null)
  
  const subjectsForExam = exams[exam as keyof typeof exams] || []

  const methods = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subjects: subjectsForExam.map((subject) => ({
        name: subject,
        grade: grades[subject] || 70,
      })),
      schoolHours: {
        start: "9:00 AM",
        end: "4:00 PM",
      },
      syllabus: "",
    },
  })

  const { fields } = useFieldArray({
    control: methods.control,
    name: "subjects",
  })
  
  // When the exam changes, reset the form with the new subjects
  useEffect(() => {
    const newSubjects = exams[exam as keyof typeof exams] || [];
    methods.reset({
      ...methods.getValues(),
      subjects: newSubjects.map(subject => ({ name: subject, grade: grades[subject] || 70 })),
    });
  }, [exam, methods, grades]);


  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    setPlan(null)
    
    // Update the global state with the new grades
    const newGrades: { [key: string]: number } = {};
    data.subjects.forEach(subject => {
        newGrades[subject.name] = subject.grade;
    });
    setGrades(newGrades);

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
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            className="lg:col-span-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>Personalize Your Study Plan</CardTitle>
                <CardDescription>
                  Enter your details, and our AI will generate a custom
                  syllabus-oriented timetable for you.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Grades Section */}
                <div className="space-y-4 rounded-md border p-4">
                  <h3 className="font-semibold">1. Recent Grades</h3>
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="grid grid-cols-3 items-center gap-4"
                    >
                      <Label
                        htmlFor={`subjects.${index}.grade`}
                        className="text-right"
                      >
                        {field.name}
                      </Label>
                      <div className="col-span-2">
                        <Input
                          id={`subjects.${index}.grade`}
                          type="number"
                          max={100}
                          min={0}
                          {...methods.register(`subjects.${index}.grade`)}
                          className="w-full"
                        />
                        {methods.formState.errors.subjects?.[index]
                          ?.grade && (
                          <p className="mt-1 text-right text-sm text-red-500">
                            {
                              methods.formState.errors.subjects[index]
                                ?.grade?.message
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* School Hours Section */}
                <div className="space-y-4 rounded-md border p-4">
                   <h3 className="font-semibold">2. School/College Hours</h3>
                   <div className="grid grid-cols-2 gap-4">
                       <div>
                           <Label>Start Time</Label>
                            <Select onValueChange={(value) => methods.setValue('schoolHours.start', value)} defaultValue={methods.getValues('schoolHours.start')}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Start Time" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timeOptions.map(time => <SelectItem key={'start-'+time} value={time}>{time}</SelectItem>)}
                                </SelectContent>
                            </Select>
                       </div>
                        <div>
                           <Label>End Time</Label>
                            <Select onValueChange={(value) => methods.setValue('schoolHours.end', value)} defaultValue={methods.getValues('schoolHours.end')}>
                                <SelectTrigger>
                                    <SelectValue placeholder="End Time" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timeOptions.map(time => <SelectItem key={'end-'+time} value={time}>{time}</SelectItem>)}
                                </SelectContent>
                            </Select>
                       </div>
                   </div>
                </div>

                {/* Syllabus Section */}
                <div className="space-y-2 rounded-md border p-4">
                  <h3 className="font-semibold">3. Exam Syllabus</h3>
                  <Textarea
                    placeholder="Paste your full exam syllabus here. The more detail, the better the plan."
                    {...methods.register("syllabus")}
                    className="h-32"
                  />
                  {methods.formState.errors.syllabus && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.syllabus.message}
                    </p>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Generate Detailed Plan
                </Button>
              </CardFooter>
            </Card>
          </form>
        </FormProvider>
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Your AI-Generated Timetable</CardTitle>
              <CardDescription>
                A detailed, topic-specific weekly schedule that prioritizes your
                weaker subjects and works around your school hours.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex h-96 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {plan && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">
                      Priority Subjects to Focus On:
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {plan.weakestSubjects.join(", ")}
                    </p>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Morning</TableHead>
                        <TableHead>Afternoon</TableHead>
                        <TableHead>Evening</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(plan.timetable).map(([day, slots]) => (
                        <TableRow key={day}>
                          <TableCell className="font-medium capitalize">
                            {day}
                          </TableCell>
                          <TableCell>{slots.morning || "---"}</TableCell>
                          <TableCell>{slots.afternoon || "---"}</TableCell>
                          <TableCell>{slots.evening || "---"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {!plan && !isLoading && (
                <div className="flex h-96 flex-col items-center justify-center rounded-lg bg-muted/50 text-center">
                  <p className="text-muted-foreground">
                    Your personalized, syllabus-aware timetable will appear
                    here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
