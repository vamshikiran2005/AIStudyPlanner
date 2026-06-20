import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function generateStudyPlan(
  subjectName: string,
  topics: string[],
  examDate: string,
  dailyHours: number
) {
  const prompt = `
    You are an expert Study Planner Agent. 
    Design a fully-customized study roadmap, daily schedule, weekly goals, and revision schedule for a student preparing for an exam.

    Subject: ${subjectName}
    Topics to cover: ${topics.join(', ')}
    Exam Date: ${examDate}
    Daily study hours available: ${dailyHours} hours

    Today's Date: ${new Date().toLocaleDateString()}

    Your task:
    1. Assess the amount of time left between today and the exam date.
    2. Divide the topics logically across the remaining weeks leading to the exam.
    3. Generate weekly goals where each goal targets specific topics.
    4. Code a detailed daily schedule list indicating sequential days (e.g. "Day 1", "Day 2", etc.) up to the exam or up to 14 days if the timeline is longer (let's plan at least the first 14 days in detail, or the exact number of days if the exam is within 14 days). Let each day have specific topics, study duration (minutes), and a creative preparation strategy (like active recall, pomodoro, Feynman technique, practice papers).
    5. Formulate a final revision schedule outlining high-impact mock testing, spacing effects, and review routines.
    6. Include a high-level high-impact roadmap overview.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roadmap: {
              type: Type.STRING,
              description: 'A professional high-level chronological summary of the study roadmap.',
            },
            weeklyGoals: {
              type: Type.ARRAY,
              description: 'List of goals categorized by week number leading to the exam.',
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: { type: Type.INTEGER },
                  goal: { type: Type.STRING },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['weekNumber', 'goal', 'topics'],
              },
            },
            dailySchedule: {
              type: Type.ARRAY,
              description: 'Daily schedule mapping Day 1, Day 2, etc. and specified topics.',
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: 'Format "Day 1", "Day 2" etc.' },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  durationMinutes: { type: Type.INTEGER, description: 'Duration of studying in minutes.' },
                  strategy: { type: Type.STRING, description: 'Specific study method like "Feynman Technique", "Active Recall", etc.' },
                },
                required: ['day', 'topics', 'durationMinutes', 'strategy'],
              },
            },
            revisionSchedule: {
              type: Type.STRING,
              description: 'Strategic guidelines for structured revision sessions in the final days.',
            },
          },
          required: ['roadmap', 'weeklyGoals', 'dailySchedule', 'revisionSchedule'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Planner Agent returned an empty response');
    }
    return JSON.parse(text.trim());
  } catch (error) {
    console.error('Planner Agent error:', error);
    throw error;
  }
}
