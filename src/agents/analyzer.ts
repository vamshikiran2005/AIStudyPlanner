import { GoogleGenAI, Type } from '@google/genai';
import { Task } from '../types.js';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function analyzeProgress(
  subjectName: string,
  tasks: Task[],
  currentDay: string // e.g. "Day 3"
) {
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Find delayed tasks
  // Simple heuristic: if the task is not completed, and its due_date (day string like "Day 1")
  // has a number strictly less than the currentDay's number, it is considered delayed.
  const currentDayNum = parseInt(currentDay.replace(/\D/g, '')) || 1;
  const analyzedTasks = tasks.map(task => {
    const taskDayNum = parseInt(task.due_date.replace(/\D/g, '')) || 1;
    const isDelayed = !task.completed && taskDayNum < currentDayNum;
    return { ...task, isDelayed };
  });

  const delayedTasks = analyzedTasks.filter(t => t.isDelayed);

  const prompt = `
    You are an expert Progress Analyzer Agent for students.
    Analyze the student's learning progress and formulate a personalized recovery plan.

    Subject: ${subjectName}
    Current study timeline indicator: ${currentDay}
    Total tasks in plan: ${totalTasks}
    Completed tasks: ${completedTasks.length} (${progressPercent}% progress)
    Delayed / Overdue tasks: ${delayedTasks.length} tasks

    List of delayed tasks:
    ${delayedTasks.map(t => `- [${t.due_date}] ${t.task_name}`).join('\n')}

    Your task:
    1. Deliver a supportive, constructive diagnostic analysis of the current bottleneck or lag.
    2. Suggest concrete, real productivity strategies to catch up (e.g., temporal bundling, specific study hacks, scaling back daily topics).
    3. Generate 3 to 5 realistic, sequential recovery actions.
    4. Summarize a revised study timeline concept for the remaining tasks.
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
            analysis: {
              type: Type.STRING,
              description: 'A deep supportive analysis of the student progress and potential hurdles.',
            },
            recoverySteps: {
              type: Type.ARRAY,
              description: 'Clear, actionable, sequential steps the student can take starting today to recover.',
              items: { type: Type.STRING },
            },
            newTimelineSummary: {
              type: Type.STRING,
              description: 'A summary explaining how backlogs will be integrated into the upcoming study days.',
            },
          },
          required: ['analysis', 'recoverySteps', 'newTimelineSummary'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Progress Analyzer Agent returned an empty response');
    }

    const aiAnalysis = JSON.parse(text.trim());
    return {
      progressPercent,
      completedCount: completedTasks.length,
      pendingCount: pendingTasks.length,
      delayedTasks: delayedTasks.map(t => t.task_name),
      analysis: aiAnalysis.analysis,
      recoverySteps: aiAnalysis.recoverySteps,
      newTimelineSummary: aiAnalysis.newTimelineSummary,
    };
  } catch (err) {
    console.error('Progress Analyzer Agent error:', err);
    return {
      progressPercent,
      completedCount: completedTasks.length,
      pendingCount: pendingTasks.length,
      delayedTasks: delayedTasks.map(t => t.task_name),
      analysis: "You're making steady progress, keep pushing forward!",
      recoverySteps: [
        "Focus on the single most critical overdue task today.",
        "Dedicate an extra 30 minutes to studying during your peak energy hours.",
        "Review key concept flashcards before moving to new material."
      ],
      newTimelineSummary: "Continue with your designated study plan, allocating brief intervals to clear past pending topics."
    };
  }
}
