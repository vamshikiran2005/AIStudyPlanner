import * as fs from 'fs';
import * as path from 'path';
import { User, Subject, Topic, StudyPlan, Task, QuizResult } from '../types.js';

const DB_FILE = path.join(process.cwd(), 'prepwise_db.json');

interface Schema {
  users: User[];
  subjects: Subject[];
  topics: Topic[];
  studyPlans: StudyPlan[];
  tasks: Task[];
  quizResults: QuizResult[];
}

function initDb(): Schema {
  if (!fs.existsSync(DB_FILE)) {
    const defaultState: Schema = {
      users: [],
      subjects: [],
      topics: [],
      studyPlans: [],
      tasks: [],
      quizResults: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
    return defaultState;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading db file, re-initializing", err);
    const defaultState: Schema = {
      users: [],
      subjects: [],
      topics: [],
      studyPlans: [],
      tasks: [],
      quizResults: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
    return defaultState;
  }
}

function saveDb(data: Schema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to DB file", err);
  }
}

export const db = {
  // --- USERS ---
  getUsers(): User[] {
    const data = initDb();
    return data.users;
  },

  getUserByEmail(email: string): User | undefined {
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  getUserById(id: string): User | undefined {
    const users = this.getUsers();
    return users.find(u => u.id === id);
  },

  createUser(name: string, email: string): User {
    const data = initDb();
    const existing = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return existing;
    }
    const newUser: User = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      created_at: new Date().toISOString(),
    };
    data.users.push(newUser);
    saveDb(data);
    return newUser;
  },

  // --- SUBJECTS ---
  getSubjects(userId: string): Subject[] {
    const data = initDb();
    return data.subjects.filter(s => s.user_id === userId);
  },

  getSubject(subjectId: string): Subject | undefined {
    const data = initDb();
    return data.subjects.find(s => s.id === subjectId);
  },

  createSubject(userId: string, name: string, examDate: string, dailyHours: number): Subject {
    const data = initDb();
    const newSubject: Subject = {
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      subject_name: name,
      exam_date: examDate,
      daily_hours: dailyHours,
    };
    data.subjects.push(newSubject);
    saveDb(data);
    return newSubject;
  },

  deleteSubject(subjectId: string) {
    const data = initDb();
    data.subjects = data.subjects.filter(s => s.id !== subjectId);
    data.topics = data.topics.filter(t => t.subject_id !== subjectId);
    const plansToDelete = data.studyPlans.filter(p => p.subject_id === subjectId).map(p => p.id);
    data.studyPlans = data.studyPlans.filter(p => p.subject_id !== subjectId);
    data.tasks = data.tasks.filter(t => !plansToDelete.includes(t.study_plan_id));
    saveDb(data);
  },

  // --- TOPICS ---
  getTopics(subjectId: string): Topic[] {
    const data = initDb();
    return data.topics.filter(t => t.subject_id === subjectId);
  },

  createTopic(subjectId: string, topicName: string): Topic {
    const data = initDb();
    const newTopic: Topic = {
      id: 'top_' + Math.random().toString(36).substr(2, 9),
      subject_id: subjectId,
      topic_name: topicName,
      status: 'pending',
    };
    data.topics.push(newTopic);
    saveDb(data);
    return newTopic;
  },

  updateTopicStatus(topicId: string, status: 'pending' | 'completed' | 'weak' | 'mastered'): Topic | undefined {
    const data = initDb();
    const topic = data.topics.find(t => t.id === topicId);
    if (topic) {
      topic.status = status;
      saveDb(data);
    }
    return topic;
  },

  updateTopicStatusByName(subjectId: string, topicName: string, status: 'pending' | 'completed' | 'weak' | 'mastered'): Topic | undefined {
    const data = initDb();
    const topic = data.topics.find(t => t.subject_id === subjectId && t.topic_name.toLowerCase() === topicName.toLowerCase());
    if (topic) {
      topic.status = status;
      saveDb(data);
    }
    return topic;
  },

  // --- STUDY PLANS ---
  getStudyPlan(subjectId: string): StudyPlan | undefined {
    const data = initDb();
    return data.studyPlans.find(s => s.subject_id === subjectId);
  },

  saveStudyPlan(userId: string, subjectId: string, planContent: StudyPlan['generated_plan']): StudyPlan {
    const data = initDb();
    // check if details already exist
    const exIndex = data.studyPlans.findIndex(s => s.subject_id === subjectId);
    const newPlan: StudyPlan = {
      id: exIndex !== -1 ? data.studyPlans[exIndex].id : 'pln_' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      subject_id: subjectId,
      generated_plan: planContent,
      created_at: new Date().toISOString(),
    };

    if (exIndex !== -1) {
      data.studyPlans[exIndex] = newPlan;
      // also clear previous tasks for this plan
      data.tasks = data.tasks.filter(t => t.study_plan_id !== newPlan.id);
    } else {
      data.studyPlans.push(newPlan);
    }

    // Generate tasks automatically from the daily schedule items
    planContent.dailySchedule.forEach(item => {
      item.topics.forEach((tName, i) => {
        data.tasks.push({
          id: 'tsk_' + Math.random().toString(36).substr(2, 9),
          study_plan_id: newPlan.id,
          task_name: `Study topic: ${tName} - (${item.strategy})`,
          due_date: item.day, // Day 1, Day 2 etc or actual date offset
          completed: false,
          topic_name: tName,
        });
      });
    });

    saveDb(data);
    return newPlan;
  },

  // --- TASKS ---
  getTasks(planId: string): Task[] {
    const data = initDb();
    return data.tasks.filter(t => t.study_plan_id === planId);
  },

  toggleTaskCompletion(taskId: string, completed: boolean): Task | undefined {
    const data = initDb();
    const task = data.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = completed;
      // If completed, let's also update the associated topic status to completed/mastered
      const plan = data.studyPlans.find(p => p.id === task.study_plan_id);
      if (plan) {
        const associatedTopic = data.topics.find(t => t.subject_id === plan.subject_id && t.topic_name.toLowerCase() === task.topic_name.toLowerCase());
        if (associatedTopic) {
          associatedTopic.status = completed ? 'completed' : 'pending';
        }
      }
      saveDb(data);
    }
    return task;
  },

  updateTasks(tasks: Task[]) {
    const data = initDb();
    tasks.forEach(updated => {
      const idx = data.tasks.findIndex(t => t.id === updated.id);
      if (idx !== -1) {
        data.tasks[idx] = updated;
      }
    });
    saveDb(data);
  },

  // --- QUIZ RESULTS ---
  getQuizResults(userId: string): QuizResult[] {
    const data = initDb();
    return data.quizResults.filter(q => q.user_id === userId);
  },

  saveQuizResult(userId: string, score: number, totalQuestions: number, topic: string): QuizResult {
    const data = initDb();
    const newResult: QuizResult = {
      id: 'qrz_' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      score,
      totalQuestions,
      topic,
      created_at: new Date().toISOString(),
    };

    // If score is high (>= 80%), mark topic as mastered. If low (< 50%), mark as weak
    const percentage = (score / totalQuestions) * 100;
    const finalStatus = percentage >= 80 ? 'mastered' : percentage < 50 ? 'weak' : 'completed';

    // Find topic and update
    data.subjects.filter(s => s.user_id === userId).forEach(subject => {
      const associatedTopic = data.topics.find(t => t.subject_id === subject.id && t.topic_name.toLowerCase() === topic.toLowerCase());
      if (associatedTopic) {
        associatedTopic.status = finalStatus;
      }
    });

    data.quizResults.push(newResult);
    saveDb(data);
    return newResult;
  },
};
