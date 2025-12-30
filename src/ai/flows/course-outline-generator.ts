"use server"
/**
 * @fileOverview An AI flow to generate a course outline for a programming language.
 *
 * - generateCourseOutline - Creates a list of topics for a beginner's course.
 * - CourseOutlineInput - The input type for the generator.
 * - CourseOutlineOutput - The return type for the generator.
 */

import { ai } from "@/ai/genkit"
import { z } from "zod"

const CourseOutlineInputSchema = z.object({
  language: z.string().describe("The programming language for the course outline."),
})
export type CourseOutlineInput = z.infer<typeof CourseOutlineInputSchema>

const CourseOutlineOutputSchema = z.object({
  language: z.string().describe("The programming language of the course."),
  topics: z.array(z.string()).describe("An array of 10-12 beginner-level topics, ordered logically from simple to more complex."),
})
export type CourseOutlineOutput = z.infer<typeof CourseOutlineOutputSchema>

export async function generateCourseOutline(
  input: CourseOutlineInput
): Promise<CourseOutlineOutput> {
  return courseOutlineFlow(input)
}

const prompt = ai.definePrompt({
  name: "courseOutlinePrompt",
  input: { schema: CourseOutlineInputSchema },
  output: { schema: CourseOutlineOutputSchema },
  prompt: `You are an expert curriculum developer, like one who creates content for W3Schools or freeCodeCamp.
Your task is to generate a beginner-friendly course curriculum for a given programming language.

The user wants to learn '{{language}}'.

Please generate a JSON object that contains:
1.  'language': The programming language for the course.
2.  'topics': A list of 10-12 essential, beginner-level topics. The topics should be ordered logically, starting from the most basic concepts (like 'Hello World' or 'Syntax') and gradually moving to slightly more complex topics (like 'Functions' or 'Loops').

Keep the topic titles concise and clear. For example: "Variables", "Data Types", "Basic Operators", "Conditional Statements".

Generate the curriculum for the language '{{language}}'.`,
})

const courseOutlineFlow = ai.defineFlow(
  {
    name: "courseOutlineFlow",
    inputSchema: CourseOutlineInputSchema,
    outputSchema: CourseOutlineOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input)
    if (!output) {
      throw new Error("Failed to generate a course outline.")
    }
    return output
  }
)
