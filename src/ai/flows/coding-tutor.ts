"use server"
/**
 * @fileOverview An AI flow to generate a beginner coding lesson.
 *
 * - generateCodingLesson - Creates a simple lesson for a given language and topic.
 * - CodingLessonInput - The input type for the lesson generator.
 * - CodingLessonOutput - The return type for the lesson generator.
 */

import { ai } from "@/ai/genkit"
import { z } from "zod"

const CodingLessonInputSchema = z.object({
  language: z.string().describe("The programming language for the lesson."),
  topic: z
    .string()
    .describe("The specific concept to be taught, e.g., 'Hello World', 'Variables', 'Functions'."),
})
export type CodingLessonInput = z.infer<typeof CodingLessonInputSchema>

const CodingLessonOutputSchema = z.object({
  language: z.string().describe("The programming language of the lesson."),
  topic: z.string().describe("The topic covered in the lesson."),
  explanation: z
    .string()
    .describe("A clear, beginner-friendly explanation of the concept."),
  codeExample: z
    .string()
    .describe(
      "A simple, complete, and runnable code snippet demonstrating the concept."
    ),
  practiceExercise: z
    .string()
    .describe(
      "A short, simple practice problem or question to test understanding."
    ),
})
export type CodingLessonOutput = z.infer<typeof CodingLessonOutputSchema>

export async function generateCodingLesson(
  input: CodingLessonInput
): Promise<CodingLessonOutput> {
  return codingTutorFlow(input)
}

const prompt = ai.definePrompt({
  name: "codingTutorPrompt",
  input: { schema: CodingLessonInputSchema },
  output: { schema: CodingLessonOutputSchema },
  prompt: `You are an expert programming tutor, like from W3Schools, who specializes in teaching absolute beginners.
Your task is to create a very simple and clear introductory lesson.

The user wants to learn about the topic '{{topic}}' in the programming language '{{language}}'.

Generate a JSON output with the following structure:
1.  **language**: The programming language being taught.
2.  **topic**: The specific topic of this lesson.
3.  **explanation**: A simple, concise explanation of the topic. Assume the user has zero prior knowledge. Use an analogy if it helps.
4.  **codeExample**: A complete, copy-paste-able "Hello, World!" style code example that is as simple as possible. It must be runnable.
5.  **practiceExercise**: A very simple exercise a beginner can do to practice the concept, like "Modify the code to print your name instead."

Generate the lesson for the language '{{language}}' and topic '{{topic}}'.`,
})

const codingTutorFlow = ai.defineFlow(
  {
    name: "codingTutorFlow",
    inputSchema: CodingLessonInputSchema,
    outputSchema: CodingLessonOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input)
    if (!output) {
      throw new Error("Failed to generate a coding lesson.")
    }
    return output
  }
)
