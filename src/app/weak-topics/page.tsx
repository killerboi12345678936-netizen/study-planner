"use client"

import { useState } from "react"
import { Loader2, BookOpenCheck } from "lucide-react"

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
import { generateContent, type ContentOutput } from "@/ai/flows/content-generator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function WeakTopicsPage() {
  const [topic, setTopic] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [content, setContent] = useState<ContentOutput | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!topic) {
      setError("Please enter a topic.")
      return
    }
    setIsLoading(true)
    setContent(null)
    setError(null)
    try {
      const result = await generateContent({ topic })
      setContent(result)
    } catch (err) {
      console.error("Failed to generate content:", err)
      setError("Sorry, I couldn't generate content for that topic. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="grid gap-8">
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Master Your Weak Topics</CardTitle>
            <CardDescription>
              Enter a topic you're struggling with, and our AI tutor will
              generate a personalized study guide to help you understand it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic Name</Label>
              <Input
                id="topic"
                placeholder="e.g., 'Newton's Laws of Motion', 'Trigonometry', 'Organic Chemistry'"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <BookOpenCheck className="mr-2 h-4 w-4" />
              )}
              Generate Study Guide
            </Button>
          </CardFooter>
        </Card>

        {isLoading && (
            <div className="mx-auto w-full max-w-3xl">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-center space-x-2">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-muted-foreground">Generating your personalized study guide...</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )}
        
        {content && (
            <Card className="mx-auto w-full max-w-3xl">
                <CardHeader>
                    <CardTitle>{content.topic}</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <Alert>
                        <AlertTitle className="font-semibold">Key Concepts</AlertTitle>
                        <AlertDescription>
                            <ul className="list-disc pl-5">
                                {content.keyConcepts.map((concept, i) => <li key={i}>{concept}</li>)}
                            </ul>
                        </AlertDescription>
                    </Alert>

                    <h3 className="mt-6">Explanation</h3>
                    <p>{content.explanation}</p>

                    <h3>Example</h3>
                    <div className="rounded-md border bg-muted/50 p-4">
                        <p className="italic">{content.example}</p>
                    </div>

                    <h3>Practice Question</h3>
                    <p>{content.practiceQuestion}</p>
                </CardContent>
            </Card>
        )}
      </div>
    </main>
  )
}
