"use server"
/**
 * @fileOverview An AI flow to generate a mock test from a syllabus.
 *
 * - generateMockTest - A function that creates a set of multiple-choice questions.
 * - MockTestInput - The input type for the generateMockTest function.
 * - MockTestOutput - The return type for the generateMockTest function.
 */

import { ai } from "@/ai/genkit"
import { z } from "zod"

const MockTestInputSchema = z.object({
  syllabus: z.string().describe("The full syllabus for the exam."),
  subject: z.string().describe("The specific subject for the mock test."),
  numQuestions: z
    .number()
    .min(5)
    .max(20)
    .default(10)
    .describe("The number of questions to generate."),
})
export type MockTestInput = z.infer<typeof MockTestInputSchema>

const QuestionSchema = z.object({
  question: z.string().describe("The question text."),
  options: z
    .array(z.string())
    .length(4)
    .describe("An array of 4 possible answers."),
  correctAnswer: z
    .string()
    .describe("The correct answer from the options array."),
})

const MockTestOutputSchema = z.object({
  subject: z.string().describe("The subject of the mock test."),
  questions: z
    .array(QuestionSchema)
    .describe("An array of generated multiple-choice questions."),
})
export type MockTestOutput = z.infer<typeof MockTestOutputSchema>

export async function generateMockTest(
  input: MockTestInput
): Promise<MockTestOutput> {
  return mockTestFlow(input)
}

const prompt = ai.definePrompt({
  name: "mockTestGeneratorPrompt",
  input: { schema: MockTestInputSchema },
  output: { schema: MockTestOutputSchema },
  prompt: `You are an expert exam creator for students. Your task is to generate a multiple-choice mock test based on a specific subject from the provided syllabus.

The user will provide:
1.  A subject: '{{subject}}'.
2.  The full syllabus for all their exams.
3.  The number of questions to generate: '{{numQuestions}}'.

Your instructions are:
1.  **Focus on the Subject:** Only generate questions for the specified subject: '{{subject}}'.
2.  **Use the Syllabus:** The questions must be relevant to the topics listed in the syllabus.
3.  **Generate MCQs:** Create {{numQuestions}} multiple-choice questions.
    -   Each question must have exactly 4 options.
    -   Each question must have one correct answer clearly identified.
    -   The questions should vary in difficulty.

Here is the student's information:
- **Subject for Test:** {{subject}}
- **Full Syllabus:**
{{{syllabus}}}

Generate a JSON output containing the list of questions for the mock test.`,
})

const mockTestFlow = ai.defineFlow(
  {
    name: "mockTestFlow",
    inputSchema: MockTestInputSchema,
    outputSchema: MockTestOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input)
    if (!output) {
      throw new Error("Failed to generate a mock test.")
    }
    return output
  }
)
