"use client"

import { useState } from "react"
import { useForm, FormProvider, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Wand2, BookCopy } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  generateMockTest,
  type MockTestOutput,
} from "@/ai/flows/mock-test-generator"
import { useDashboardState, exams } from "@/hooks/use-dashboard-state"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const formSchema = z.object({
  subject: z.string().min(1, "Please select a subject."),
  syllabus: z
    .string()
    .min(50, "Please provide a reasonably detailed syllabus."),
  numQuestions: z.coerce.number().min(5).max(20).default(10),
})

type FormData = z.infer<typeof formSchema>

const answerSchema = z.object({
  answers: z.array(z.string()),
})
type AnswerFormData = z.infer<typeof answerSchema>

export default function MockTestPage() {
  const { exam, addMockTestScore } = useDashboardState()
  const subjectsForExam = exams[exam as keyof typeof exams] || []

  const [isLoading, setIsLoading] = useState(false)
  const [testData, setTestData] = useState<MockTestOutput | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const methods = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: subjectsForExam[0] || "",
      syllabus: "",
      numQuestions: 10,
    },
  })

  const answerMethods = useForm<AnswerFormData>({
    resolver: zodResolver(answerSchema),
  })

  const handleGenerateTest = async (data: FormData) => {
    setIsLoading(true)
    setTestData(null)
    setSubmitted(false)
    try {
      const result = await generateMockTest(data)
      setTestData(result)
      answerMethods.reset({
        answers: new Array(result.questions.length).fill(""),
      })
    } catch (error) {
      console.error("Failed to generate mock test:", error)
      // You could show a toast notification here
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmission = (data: AnswerFormData) => {
    if (!testData) return
    let correctAnswers = 0
    testData.questions.forEach((q, index) => {
      if (data.answers[index] === q.correctAnswer) {
        correctAnswers++
      }
    })
    const calculatedScore = Math.round(
      (correctAnswers / testData.questions.length) * 100
    )
    setScore(calculatedScore)
    addMockTestScore(calculatedScore)
    setSubmitted(true)
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        {/* Setup Form */}
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(handleGenerateTest)}
            className="lg:col-span-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>Generate Mock Test</CardTitle>
                <CardDescription>
                  Create a custom test based on your syllabus for any subject.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Subject</Label>
                  <Select
                    onValueChange={(value) =>
                      methods.setValue("subject", value)
                    }
                    defaultValue={methods.getValues("subject")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjectsForExam.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Syllabus</Label>
                  <Textarea
                    placeholder="Paste your syllabus here. The more details you provide, the better the test."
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
                  Generate Test
                </Button>
              </CardFooter>
            </Card>
          </form>
        </FormProvider>

        {/* Test Display */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Your Custom Mock Test</CardTitle>
              <CardDescription>
                Answer the questions below and submit to see your score.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex h-96 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}

              {testData && !isLoading && (
                <FormProvider {...answerMethods}>
                  <form
                    onSubmit={answerMethods.handleSubmit(handleSubmission)}
                    className="space-y-8"
                  >
                    {testData.questions.map((q, index) => (
                      <div key={index} className="space-y-4">
                        <p className="font-semibold">
                          {index + 1}. {q.question}
                        </p>
                        <RadioGroup
                          onValueChange={(value) =>
                            answerMethods.setValue(`answers.${index}`, value)
                          }
                          className="space-y-2"
                          disabled={submitted}
                        >
                          {q.options.map((option, i) => {
                            const isCorrect = submitted && option === q.correctAnswer
                            const isSelected = answerMethods.watch(`answers.${index}`) === option
                            const isIncorrectSelected = submitted && isSelected && !isCorrect
                            
                            return (
                                <div
                                key={i}
                                className={`flex items-center space-x-2 rounded-md border p-3 
                                    ${isCorrect ? "border-green-500 bg-green-500/10" : ""}
                                    ${isIncorrectSelected ? "border-red-500 bg-red-500/10" : ""}
                                `}
                                >
                                <RadioGroupItem
                                    value={option}
                                    id={`q${index}-o${i}`}
                                />
                                <Label htmlFor={`q${index}-o${i}`} className="flex-1">
                                    {option}
                                </Label>
                                </div>
                            )
                          })}
                        </RadioGroup>
                      </div>
                    ))}

                    {!submitted && (
                      <Button type="submit" className="w-full">
                        Submit Test
                      </Button>
                    )}
                  </form>
                </FormProvider>
              )}

              {submitted && testData && (
                <div className="mt-8">
                  <Separator />
                  <div className="mt-6 text-center">
                    <h3 className="text-2xl font-bold">Test Complete!</h3>
                    <p className="text-4xl font-extrabold text-primary">{score}%</p>
                    <p className="text-muted-foreground">
                      You scored {score} out of 100.
                    </p>
                    <Button onClick={() => setTestData(null)} className="mt-6">
                      Create New Test
                    </Button>
                  </div>
                </div>
              )}

              {!testData && !isLoading && (
                <div className="flex h-96 flex-col items-center justify-center rounded-lg bg-muted/50 text-center">
                  <BookCopy className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    Your generated test will appear here.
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
