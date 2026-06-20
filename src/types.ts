export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  subject_name: string;
  exam_date: string;
  daily_hours: number;
}

export interface Topic {
  id: string;
  subject_id: string;
  topic_name: string;
  status: 'pending' | 'completed' | 'weak' | 'mastered';
}

export interface WeeklyGoal {
  weekNumber: number;
  goal: string;
  topics: string[];
}

export interface DailyScheduleItem {
  day: string; // e.g., "Day 1", "2026-06-21"
  topics: string[];
  durationMinutes: number;
  strategy: string;
}

export interface StudyPlanContent {
  roadmap: string;
  weeklyGoals: WeeklyGoal[];
  dailySchedule: DailyScheduleItem[];
  revisionSchedule: string;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  subject_id: string;
  generated_plan: StudyPlanContent;
  created_at: string;
}

export interface Task {
  id: string;
  study_plan_id: string;
  task_name: string;
  due_date: string; // "YYYY-MM-DD"
  completed: boolean;
  topic_name: string;
  isDelayed?: boolean;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'coding' | 'short';
  question: string;
  options?: string[]; // for mcq
  correctAnswer: string;
  explanation: string;
}

export interface QuizResult {
  id: string;
  user_id: string;
  score: number;
  totalQuestions: number;
  topic: string;
  created_at: string;
}

export interface RecommendationResource {
  type: 'video' | 'article' | 'documentation' | 'practice';
  title: string;
  url: string;
  description: string;
  durationOrLength?: string;
}

export interface AnalyticsSummary {
  totalStudyHours: number;
  completedTasks: number;
  totalTasks: number;
  upcomingDeadlinesCount: number;
  weakTopics: string[];
  masteredTopics: string[];
  performanceTrendsByDay: { day: string; tasksCompleted: number }[];
  quizPerformance: { topic: string; averageScore: number }[];
}

export interface RecoveryPlan {
  analysis: string;
  delayedTasks: string[];
  recoverySteps: string[];
  newTimelineSummary: string;
}
