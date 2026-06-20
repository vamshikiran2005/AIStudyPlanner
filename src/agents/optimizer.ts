import { GoogleGenAI, Type } from '@google/genai';
import { StudyPlanContent, Task } from '../types.js';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function optimizeSchedule(
  subjectName: string,
  currentPlanContent: StudyPlanContent,
  tasks: Task[],
  daysRemaining: number,
  dailyHours: number
) {
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);

  // Extract names of topics that are still pending
  const completedTopicNames = new Set(completedTasks.map(t => t.topic_name));
  const pendingTopicNames = Array.from(new Set(pendingTasks.map(t => t.topic_name)));

  const prompt = `
    You are an expert Schedule Optimization Agent.
    Your task is to dynamically REPLAN and optimize a student's study plan because they have missed tasks or fallen behind.
    
    Subject: ${subjectName}
    Days remaining until exam: ${daysRemaining} days
    Daily study hours: ${dailyHours} hours

    Completed topics: ${Array.from(completedTopicNames).join(', ') || 'None yet'}
    Pending topics that MUST be rescheduled: ${pendingTopicNames.join(', ') || 'None (fully caught up)'}

    Original Plan Roadmap:
    ${currentPlanContent.roadmap}

    Your task:
    1. Reallocate all pending topics across the remaining ${daysRemaining} days.
    2. Maintain the study constraint of ${dailyHours} study hours per day.
    3. Generate a brand new daily study schedule (Day 1, Day 2 etc., up to the remaining ${daysRemaining} days or up to 14 days) which consolidates the pending topics.
    4. Formulate fresh weekly goals matching the consolidated timeline.
    5. Draft a revised high-level roadmap and an assertive recovery revision schedule.
    
    Make sure the plan feels realistic but encourages immediate catching-up.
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
              description: 'A revised chronological overview of the study roadmap reflecting the replanning.',
            },
            weeklyGoals: {
              type: Type.ARRAY,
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
              description: 'Rescheduled daily list for the remaining days.',
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: 'E.g., "Day 1", "Day 2", etc.' },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  durationMinutes: { type: Type.INTEGER },
                  strategy: { type: Type.STRING, description: 'Optimized study technique.' },
                },
                required: ['day', 'topics', 'durationMinutes', 'strategy'],
              },
            },
            revisionSchedule: {
              type: Type.STRING,
              description: 'An optimized fast-track revision guide for the final lead-up.',
            },
          },
          required: ['roadmap', 'weeklyGoals', 'dailySchedule', 'revisionSchedule'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Optimizer Agent returned empty text');
    }
    return JSON.parse(text.trim());
  } catch (error) {
    console.error('Optimizer Agent error:', error);
    // Fallback: simple programmatic reschedule if AI fails
    const mockDaily: StudyPlanContent['dailySchedule'] = [];
    const subjectsPerDay = Math.ceil(pendingTopicNames.length / Math.max(1, daysRemaining));

    for (let d = 1; d <= Math.min(14, daysRemaining); d++) {
      const idxStart = (d - 1) * subjectsPerDay;
      const todayTopics = pendingTopicNames.slice(idxStart, idxStart + subjectsPerDay);
      if (todayTopics.length > 0) {
        mockDaily.push({
          day: `Day ${d}`,
          topics: todayTopics,
          durationMinutes: dailyHours * 60,
          strategy: 'Accelerated review with mini active-recall checks.'
        });
      }
    }

    return {
      roadmap: `Accelerated recovery plan for ${subjectName}. We have consolidated the outstanding tasks into the remaining ${daysRemaining} days.`,
      weeklyGoals: [
        {
          weekNumber: 1,
          goal: 'Clear all overdue backlogs quickly.',
          topics: pendingTopicNames
        }
      ],
      dailySchedule: mockDaily.length > 0 ? mockDaily : currentPlanContent.dailySchedule,
      revisionSchedule: 'Integrate mock tests directly adjacent to study intervals.'
    };
  }
}
