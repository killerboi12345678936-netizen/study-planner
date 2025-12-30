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
import { Code2 } from 'lucide-react';

const languages = [
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'TypeScript',
  'Go',
];

export default function LearnCodingPage() {
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleStartLearning = () => {
    if (!selectedLanguage) return;
    setIsLoading(true);
    // In a real scenario, you would call an AI flow here.
    setTimeout(() => {
      setGeneratedContent(
        `Here is a basic "Hello, World!" example in ${selectedLanguage}:\n\n// Add ${selectedLanguage} code here...`
      );
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="grid gap-8">
      <Card className="mx-auto w-full max-w-3xl">
        <CardHeader>
          <CardTitle>Learn to Code with AI</CardTitle>
          <CardDescription>
            Select a programming language to get started with a personalized
            learning path.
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
          <Button
            onClick={handleStartLearning}
            disabled={!selectedLanguage || isLoading}
            className="w-full"
          >
            {isLoading ? 'Generating...' : 'Start Learning'}
          </Button>
        </CardContent>
      </Card>

      {(isLoading || generatedContent) && (
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code2 /> Your First Lesson: {selectedLanguage}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Your personalized lesson is being generated...</p>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="rounded-md bg-muted p-4">
                  <code>{generatedContent}</code>
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
