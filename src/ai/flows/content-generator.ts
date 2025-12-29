"use server"
/**
 * @fileOverview An AI flow to generate educational content for a specific topic.
 *
 * - generateContent - A function that creates study material.
 * - ContentInput - The input type for the generateContent function.
 * - ContentOutput - The return type for the generateContent function.
 */

import { ai } from "@/ai/genkit"
import { z } from "zod"

const ContentInputSchema = z.object({
  topic: z.string().describe("The specific academic topic the user wants to learn about."),
})
export type ContentInput = z.infer<typeof ContentInputSchema>

const ContentOutputSchema = z.object({
  topic: z.string().describe("The title of the topic being explained."),
  keyConcepts: z.array(z.string()).describe("A bulleted list of the 3-4 most important concepts or formulas related to the topic."),
  explanation: z.string().describe("A clear, concise, and easy-to-understand explanation of the topic, aimed at a high school student."),
  example: z.string().describe("A simple, real-world or academic example that illustrates the topic in action."),
  practiceQuestion: z.string().describe("A single practice question or problem that the student can solve to test their understanding."),
})
export type ContentOutput = z.infer<typeof ContentOutputSchema>

export async function generateContent(input: ContentInput): Promise<ContentOutput> {
  return contentFlow(input)
}

const prompt = ai.definePrompt({
  name: "contentGeneratorPrompt",
  input: { schema: ContentInputSchema },
  output: { schema: ContentOutputSchema },
  prompt: `You are an expert tutor who excels at breaking down complex topics for students. A student is struggling with the topic: '{{topic}}'.

Your task is to generate a simple, one-page study guide for this topic. The output must be clear, concise, and highly educational.

1.  **Topic Title:** State the topic clearly.
2.  **Key Concepts:** Identify and list the 3-4 most critical concepts, formulas, or definitions.
3.  **Explanation:** Provide a simple, step-by-step explanation of the core idea. Use analogies if helpful.
4.  **Example:** Give one clear, simple example that demonstrates the concept.
5.  **Practice Question:** Create one relevant practice question that allows the student to apply what they've learned.

Generate the JSON output based on these instructions for the topic: {{topic}}.`,
})

const contentFlow = ai.defineFlow(
  {
    name: "contentFlow",
    inputSchema: ContentInputSchema,
    outputSchema: ContentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input)
    if (!output) {
      throw new Error("Failed to generate content.")
    }
    return output
  }
)
