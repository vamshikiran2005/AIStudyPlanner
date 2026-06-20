import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function generateMotivation(
  studentName: string,
  progressPercent: number,
  delayedCount: number
) {
  const prompt = `
    You are an inspiring, warm, and highly professional Motivation and Productivity Agent.
    Your mission is to boost the student's morale and offer highly practical study advice.

    Student Name: ${studentName}
    Current study progress: ${progressPercent}% tasks completed
    Pending/delayed tasks: ${delayedCount} overdue

    Generate:
    1. A deeply personalized, supportive, and uplifting daily motivational message.
    2. A technical, direct "Productivity Tip of the Day" (e.g. Pomodoro details, brain food, sleep patterns, active recall frequency).
    3. An expert "Exam preparation advice" tidbit centered around managing test anxiety, handling time limits, and optimizing scores.
    
    Make it feel genuinely professional, encouraging, and human. Avoid overly generic slogans.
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
            motivationalMessage: { type: Type.STRING },
            productivityTip: { type: Type.STRING },
            testAdvice: { type: Type.STRING },
          },
          required: ['motivationalMessage', 'productivityTip', 'testAdvice'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Motivation Agent returned empty text');
    }
    return JSON.parse(text.trim());
  } catch (err) {
    console.error('Motivation Agent error:', err);
    return {
      motivationalMessage: `Hey ${studentName}, every small step counts. Even if there are some pending tasks, you have achieved ${progressPercent}% of your goals! Maintain your focus and take it one hour at a time.`,
      productivityTip: `Try the 50/10 rule today: Study with intense focus for 50 minutes, then take a full 10-minute break completely away from screens to reboot your working memory.`,
      testAdvice: `Begin doing timed mock practice sessions. Simulating the exact exam pressure lowers cortisol on the actual exam day and speeds up recall.`,
    };
  }
}
