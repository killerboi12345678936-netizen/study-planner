'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Code2, Loader2 } from 'lucide-react';
import { generateCodingLesson, type CodingLessonOutput } from '@/ai/flows/coding-tutor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


const languages = [
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'TypeScript',
  'Go',
  'HTML',
  'CSS'
];

export default function LearnCodingPage() {
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [generatedContent, setGeneratedContent] = useState<CodingLessonOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartLearning = async () => {
    if (!selectedLanguage) return;
    setIsLoading(true);
    setError(null);
    setGeneratedContent(null);
    
    try {
      const result = await generateCodingLesson({ language: selectedLanguage, topic: 'Hello World' });
      setGeneratedContent(result);
    } catch (err) {
        console.error("Failed to generate coding lesson:", err);
        setError("Sorry, I couldn't generate a lesson for that language. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8">
      <Card className="mx-auto w-full max-w-3xl">
        <CardHeader>
          <CardTitle>Learn to Code with AI</CardTitle>
          <CardDescription>
            Select a programming language to get started with a personalized
            "Hello, World!" lesson.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="Select a language..." />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang} value={lang}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
           {error && (
              <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
              </Alert>
          )}
          <Button
            onClick={handleStartLearning}
            disabled={!selectedLanguage || isLoading}
            className="w-full"
          >
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : 'Start Learning'}
          </Button>
        </CardContent>
      </Card>
      
      {isLoading && (
        <Card className="mx-auto w-full max-w-3xl">
           <CardContent className="p-6">
              <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Your personalized lesson is being generated...</p>
              </div>
          </CardContent>
        </Card>
      )}

      {generatedContent && (
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code2 /> Your First Lesson: {generatedContent.language} - {generatedContent.topic}
            </CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-6">
              <div>
                <h3>Explanation</h3>
                <p>{generatedContent.explanation}</p>
              </div>

              <div>
                <h3>Code Example</h3>
                <pre className="rounded-md bg-muted p-4 text-sm">
                  <code>{generatedContent.codeExample}</code>
                </pre>
              </div>

              <Alert>
                  <AlertTitle className="font-semibold">Practice Exercise</AlertTitle>
                  <AlertDescription>
                      <p>{generatedContent.practiceExercise}</p>
                  </AlertDescription>
              </Alert>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
