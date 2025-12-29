"use server"
/**
 * @fileOverview A personalized study planner AI flow.
 *
 * - generatePlan - A function that creates a study plan based on student grades.
 * - PlannerInput - The input type for the generatePlan function.
 * - PlannerOutput - The return type for the generatePlan function.
 */

import { ai } from "@/ai/genkit"
import { z } from "genkit/zod"

const PlannerInputSchema = z.object({
  subjects: z.array(
    z.object({
      name: z.string().describe("The name of the subject."),
      grade: z.number().describe("The student's last score in this subject (out of 100)."),
    })
  ),
})
export type PlannerInput = z.infer<typeof PlannerInputSchema>

const PlannerOutputSchema = z.object({
  weakestSubjects: z
    .array(z.string())
    .describe(
      "A list of the user's 2-3 weakest subjects, ordered from weakest to strongest."
    ),
  timetable: z.object({
      monday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      tuesday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      wednesday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      thursday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      friday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      saturday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
      sunday: z.object({ morning: z.string(), afternoon: z.string(), evening: z.string() }),
    }).describe("A 7-day study timetable with 3 slots per day: morning, afternoon, evening. Assign subjects to these slots. Prioritize weaker subjects. Include some breaks.")
})
export type PlannerOutput = z.infer<typeof PlannerOutputSchema>

export async function generatePlan(
  input: PlannerInput
): Promise<PlannerOutput> {
  return plannerFlow(input)
}

const prompt = ai.definePrompt({
  name: "plannerPrompt",
  input: { schema: PlannerInputSchema },
  output: { schema: PlannerOutputSchema },
  prompt: `You are an expert academic advisor for students. Your task is to create a personalized weekly study plan based on the student's recent grades.

The user will provide a list of subjects and their corresponding scores (out of 100).

1.  **Identify Weak Subjects:** Analyze the scores to identify the 2 or 3 subjects the student struggles with the most (lowest scores). List these as the 'weakestSubjects'.

2.  **Create a Timetable:** Generate a 7-day (monday to sunday) study timetable with three daily slots: 'morning', 'afternoon', and 'evening'.
    -   **Prioritize weak subjects:** Allocate more study slots to the weakest subjects.
    -   **Distribute subjects:** Ensure a balanced distribution of all subjects throughout the week. Don't schedule the same subject back-to-back.
    -   **Include breaks:** Strategically place 'Break' or 'Revision' slots to prevent burnout. At least one slot per day should be a break. Saturday and Sunday should have more flexible schedules (e.g., more breaks or shorter slots).
    -   **Be realistic:** Create a schedule that a real student can follow.

Here are the student's grades:
{{#each subjects}}
- {{name}}: {{grade}}/100
{{/each}}

Generate the JSON output for the 'weakestSubjects' and the 'timetable'.`,
})

const plannerFlow = ai.defineFlow(
  {
    name: "plannerFlow",
    inputSchema: PlannerInputSchema,
    outputSchema: PlannerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input)
    if (!output) {
      throw new Error("Failed to generate a study plan.")
    }
    return output
  }
)
