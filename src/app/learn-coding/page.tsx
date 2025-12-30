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
import { Code2, Loader2, ListTree, BookOpen } from 'lucide-react';
import { generateCodingLesson, type CodingLessonOutput } from '@/ai/flows/coding-tutor';
import { generateCourseOutline, type CourseOutlineOutput } from '@/ai/flows/course-outline-generator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const languages = [
  'HTML',
  'CSS',
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'TypeScript',
  'Go',
  'Lua',
];

export default function LearnCodingPage() {
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [courseOutline, setCourseOutline] = useState<CourseOutlineOutput | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [lessonContent, setLessonContent] = useState<CodingLessonOutput | null>(null);
  
  const [isOutlineLoading, setIsOutlineLoading] = useState(false);
  const [isLessonLoading, setIsLessonLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateOutline = async () => {
    if (!selectedLanguage) return;
    setIsOutlineLoading(true);
    setError(null);
    setCourseOutline(null);
    setLessonContent(null);
    setSelectedTopic(null);
    
    try {
      const result = await generateCourseOutline({ language: selectedLanguage });
      setCourseOutline(result);
    } catch (err) {
      console.error("Failed to generate course outline:", err);
      setError("Sorry, I couldn't generate a course outline for that language. Please try again.");
    } finally {
      setIsOutlineLoading(false);
    }
  };

  const handleGenerateLesson = async (topic: string) => {
    if (!selectedLanguage || !topic) return;
    setSelectedTopic(topic);
    setIsLessonLoading(true);
    setError(null);
    setLessonContent(null);

    try {
      const result = await generateCodingLesson({ language: selectedLanguage, topic });
      setLessonContent(result);
    } catch (err) {
      console.error("Failed to generate coding lesson:", err);
      setError(`Sorry, I couldn't generate a lesson for '${topic}'. Please try another topic.`);
    } finally {
      setIsLessonLoading(false);
    }
  }

  return (
    <div className="grid gap-8">
      <Card className="mx-auto w-full max-w-3xl">
        <CardHeader>
          <CardTitle>Learn to Code with AI</CardTitle>
          <CardDescription>
            Select a programming language to generate a beginner's course outline.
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
            onClick={handleGenerateOutline}
            disabled={!selectedLanguage || isOutlineLoading}
            className="w-full"
          >
            {isOutlineLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Outline...</> : <><ListTree className="mr-2 h-4 w-4" /> Generate Course Outline</>}
          </Button>
        </CardContent>
      </Card>
      
      {(isOutlineLoading || courseOutline) && (
        <Card className="mx-auto w-full max-w-3xl">
           <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ListTree /> {selectedLanguage} Course Outline
                </CardTitle>
            </CardHeader>
            <CardContent>
                {isOutlineLoading ? (
                    <div className="flex items-center justify-center space-x-2 p-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground">Building your curriculum...</p>
                    </div>
                ) : courseOutline && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground mb-4">Click a topic below to generate a detailed lesson.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {courseOutline.topics.map((topic) => (
                        <Button 
                          key={topic} 
                          variant={selectedTopic === topic ? 'default' : 'outline'}
                          onClick={() => handleGenerateLesson(topic)}
                          disabled={isLessonLoading}
                          className="w-full justify-start text-left"
                        >
                          {isLessonLoading && selectedTopic === topic ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BookOpen className="mr-2 h-4 w-4" />}
                          {topic}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
            </CardContent>
        </Card>
      )}

      {(isLessonLoading || lessonContent) && (
          <Card className="mx-auto w-full max-w-3xl">
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                      <Code2 /> {lessonContent?.topic || 'Loading...'}
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  {isLessonLoading ? (
                       <div className="flex items-center justify-center space-x-2 p-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                          <p className="text-muted-foreground">Generating your lesson...</p>
                      </div>
                  ) : lessonContent && (
                      <div className="prose prose-sm dark:prose-invert max-w-none space-y-6">
                          <Accordion type="single" collapsible defaultValue="explanation" className="w-full">
                              <AccordionItem value="explanation">
                                  <AccordionTrigger>Explanation</AccordionTrigger>
                                  <AccordionContent>
                                      <p>{lessonContent.explanation}</p>
                                  </AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="code-example">
                                  <AccordionTrigger>Code Example</AccordionTrigger>
                                  <AccordionContent>
                                      <pre className="rounded-md bg-muted p-4 text-sm">
                                          <code>{lessonContent.codeExample}</code>
                                      </pre>
                                  </AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="practice-exercise">
                                <AccordionTrigger>Practice Exercise</AccordionTrigger>
                                <AccordionContent>
                                  <Alert>
                                    <AlertDescription>
                                        <p>{lessonContent.practiceExercise}</p>
                                    </AlertDescription>
                                  </Alert>
                                </AccordionContent>
                              </AccordionItem>
                          </Accordion>
                      </div>
                  )}
              </CardContent>
          </Card>
      )}
    </div>
  );
}
