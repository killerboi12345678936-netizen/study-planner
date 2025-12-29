"use server"
/**
 * @fileOverview A personalized study planner AI flow.
 *
 * - generatePlan - A function that creates a study plan based on student grades.
 * - PlannerInput - The input type for the generatePlan function.
 * - PlannerOutput - The return type for the generatePlan function.
 */

import { ai } from "@/ai/genkit"
import { z } from "zod"

const PlannerInputSchema = z.object({
  subjects: z.array(
    z.object({
      name: z.string().describe("The name of the subject."),
      grade: z
        .number()
        .describe("The student's last score in this subject (out of 100)."),
    })
  ),
  schoolHours: z.object({
      start: z.string().describe("The start time of school/college, e.g., '9:00 AM'"),
      end: z.string().describe("The end time of school/college, e.g., '4:00 PM'"),
    }).describe("The student's daily fixed school/college hours."),
  syllabus: z.string().describe('The entire syllabus for the exam. Can be a simple list or a detailed breakdown of topics and sub-topics per subject.')
})
export type PlannerInput = z.infer<typeof PlannerInputSchema>

const PlannerOutputSchema = z.object({
  weakestSubjects: z
    .array(z.string())
    .describe(
      "A list of the user's 2-3 weakest subjects, ordered from weakest to strongest."
    ),
  timetable: z
    .object({
      monday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      tuesday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      wednesday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      thursday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      friday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      saturday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
      sunday: z.object({
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
      }),
    })
    .describe(
      "A 7-day study timetable with 3 slots per day: morning, afternoon, evening. Assign specific topics from the syllabus to these slots. Prioritize weaker subjects. The school/college hours are blocked and should not have any study topics scheduled. Include some 'Break' or 'Revision' slots."
    ),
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
  prompt: `You are an expert academic advisor for students. Your task is to create a personalized, syllabus-oriented weekly study plan based on the student's recent grades, school schedule, and exam syllabus.

The student will provide:
1.  A list of subjects and their corresponding scores (out of 100).
2.  Their daily school/college hours, which are blocked and unavailable for studying.
3.  The full syllabus for their exam.

Your instructions are:
1.  **Identify Weak Subjects:** Analyze the scores to identify the 2 or 3 subjects the student struggles with the most (lowest scores). List these as the 'weakestSubjects'.
2.  **Create a Topic-Based Timetable:** Generate a 7-day (Monday to Sunday) study timetable with three daily slots: 'morning' (approx. 6am-12pm), 'afternoon' (approx. 12pm-6pm), and 'evening' (approx. 6pm-11pm).
    -   **Respect Blocked Hours:** The student's school hours from {{schoolHours.start}} to {{schoolHours.end}} are NOT available for studying. Do not schedule any academic activities during this time block. Slots that overlap with these hours should be marked as "School/College".
    -   **Assign Specific Topics:** Instead of just putting the subject name, pick a specific topic or chapter from the provided syllabus to schedule in each slot. For example, instead of "Math", schedule "Math: Vectors" or "Physics: Kinematics".
    -   **Prioritize Weak Subjects:** Allocate more study slots to the weakest subjects and their topics.
    -   **Distribute Subjects:** Ensure a balanced distribution of all subjects and their topics throughout the week. Don't schedule the same subject back-to-back.
    -   **Include Breaks:** Strategically place 'Break', 'Revision', or 'Free Time' slots to prevent burnout. At least one slot per day should be a break. Saturday and Sunday should have a more relaxed schedule.
    -   **Be Realistic:** Create a schedule that a real student can follow. A slot can contain one or two related topics.

Here is the student's information:
- **Grades:**
{{#each subjects}}
  - {{name}}: {{grade}}/100
{{/each}}
- **School/College Hours:** {{schoolHours.start}} to {{schoolHours.end}} (Blocked)
- **Syllabus:**
{{{syllabus}}}

Generate the JSON output for the 'weakestSubjects' and the detailed 'timetable'.`,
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
