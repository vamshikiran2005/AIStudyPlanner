import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  TrendingUp,
  Video,
  Award,
  RefreshCw,
  Sliders,
  CheckSquare,
  Square,
  Flame,
  User,
  LogOut,
  Calendar,
  Layers,
  ArrowRight,
  BookOpenCheck,
  Search,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  FileText,
  Brain,
  Hash,
  Send,
  ExternalLink,
  ChevronRight,
  Play,
  Mic,
  MicOff,
  Sun,
  Moon,
  Download,
  Trophy,
  Target,
  Lock,
  Check
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import { User as UserType, Subject, Topic, StudyPlan, Task, QuizQuestion, QuizResult, AnalyticsSummary, RecommendationResource, RecoveryPlan } from './types';

// Simple Alert notification component
interface AlertBannerProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

function AlertBanner({ message, type, onClose }: AlertBannerProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
             type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
             'bg-indigo-50 border-indigo-200 text-indigo-800';

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border ${bg} shadow-xl backdrop-blur-md max-w-sm`}>
      <Sparkles className="w-5 h-5 shrink-0 text-indigo-500" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

interface TabEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionText: string;
  onAction: () => void;
}

function TabEmptyState({ icon, title, description, actionText, onAction }: TabEmptyStateProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 max-w-lg mx-auto text-center my-12 space-y-6">
      <div className="mx-auto w-16 h-16 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
      <button
        onClick={onAction}
        className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 px-6 rounded-xl transition-all inline-flex items-center gap-2 shadow-lg shadow-indigo-100"
      >
        <span>{actionText}</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<UserType | null>(() => {
    const stored = localStorage.getItem('prepwise_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('prepwise_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('prepwise_theme', theme);
  }, [theme]);

  const [studyDates, setStudyDates] = useState<string[]>(() => {
    const saved = localStorage.getItem('prepwise_study_dates');
    return saved ? JSON.parse(saved) : [new Date().toISOString().split('T')[0]];
  });

  const [hasPerfectQuiz, setHasPerfectQuiz] = useState<boolean>(() => {
    return localStorage.getItem('prepwise_perfect_quiz') === 'true';
  });

  const [hasReplanned, setHasReplanned] = useState<boolean>(() => {
    return localStorage.getItem('prepwise_has_replanned') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('prepwise_study_dates', JSON.stringify(studyDates));
  }, [studyDates]);

  useEffect(() => {
    localStorage.setItem('prepwise_perfect_quiz', String(hasPerfectQuiz));
  }, [hasPerfectQuiz]);

  useEffect(() => {
    localStorage.setItem('prepwise_has_replanned', String(hasReplanned));
  }, [hasReplanned]);

  const registerStudyActivity = (customDate?: string) => {
    const todayStr = customDate || new Date().toISOString().split('T')[0];
    setStudyDates(prev => {
      if (prev.includes(todayStr)) return prev;
      return [...prev, todayStr];
    });
  };

  const calculateStreak = (datesArr: string[]): number => {
    if (!datesArr || datesArr.length === 0) return 0;
    const sortedUniqueDates = Array.from(new Set(datesArr))
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (sortedUniqueDates[0] !== todayStr && sortedUniqueDates[0] !== yesterdayStr) {
      return 0;
    }
    
    let streak = 1;
    for (let i = 0; i < sortedUniqueDates.length - 1; i++) {
      const current = new Date(sortedUniqueDates[i]);
      const next = new Date(sortedUniqueDates[i + 1]);
      const diffTime = current.getTime() - next.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak++;
      } else if (diffDays > 1) {
        break;
      }
    }
    return streak;
  };

  const simulateFiveDayStreak = () => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    setStudyDates(dates);
    triggerAlert('Successfully simulated a consecutive 5-Day Study Streak check-in!', 'success');
  };

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [currentSubject, setCurrentSubject] = useState<Subject | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Tab handling
  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner' | 'resources' | 'quiz' | 'analytics'>('dashboard');

  // Loadings
  const [loading, setLoading] = useState<boolean>(false);
  const [replanLoading, setReplanLoading] = useState<boolean>(false);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [resourcesLoading, setResourcesLoading] = useState<boolean>(false);

  // Forms
  const [authForm, setAuthForm] = useState({ name: '', email: '', isSignUp: false });
  const [newSubForm, setNewSubForm] = useState({ name: '', examDate: '', dailyHours: 2, topicsRaw: '' });
  
  // Agent States
  const [motivation, setMotivation] = useState<{ motivationalMessage: string; productivityTip: string; testAdvice: string } | null>(null);
  const [progressAnalysis, setProgressAnalysis] = useState<any | null>(null);
  const [smartReplanConfig, setSmartReplanConfig] = useState({ show: false, daysRemaining: 7, dailyHours: 3 });
  const [resourceTopic, setResourceTopic] = useState<string>('');
  const [resources, setResources] = useState<RecommendationResource[]>([]);
  const [quizTopic, setQuizTopic] = useState<string>('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  // Notifications
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const triggerAlert = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setAlert({ message, type });
  };

  // Voice dictation state handles
  const [isListeningSubject, setIsListeningSubject] = useState(false);
  const [isListeningTopics, setIsListeningTopics] = useState(false);
  const isSpeechSupported = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const toggleSpeechSubject = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      triggerAlert('Speech recognition is not supported in this browser.', 'error');
      return;
    }

    if (isListeningSubject) {
      if ((window as any)._subjectRecognition) {
        try {
          ((window as any)._subjectRecognition).stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningSubject(false);
    } else {
      if (isListeningTopics) {
        toggleSpeechTopics();
      }

      try {
        const rec = new SpeechRecognitionAPI();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setIsListeningSubject(true);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setNewSubForm(prev => {
              const currentVal = prev.name;
              const appended = currentVal.trim() ? `${currentVal.trim()} ${transcript}` : transcript;
              return { ...prev, name: appended };
            });
            triggerAlert(`Dictated: "${transcript}"`, 'success');
          }
        };

        rec.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            triggerAlert('Microphone access is blocked. Please allow browser microphone permission.', 'error');
          } else if (event.error !== 'aborted') {
            triggerAlert(`Speech error: ${event.error}`, 'error');
          }
          setIsListeningSubject(false);
        };

        rec.onend = () => {
          setIsListeningSubject(false);
        };

        (window as any)._subjectRecognition = rec;
        rec.start();
      } catch (err) {
        console.error(err);
        triggerAlert('Could not start speech engine.', 'error');
        setIsListeningSubject(false);
      }
    }
  };

  const toggleSpeechTopics = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      triggerAlert('Speech recognition is not supported in this browser.', 'error');
      return;
    }

    if (isListeningTopics) {
      if ((window as any)._topicsRecognition) {
        try {
          ((window as any)._topicsRecognition).stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningTopics(false);
    } else {
      if (isListeningSubject) {
        toggleSpeechSubject();
      }

      try {
        const rec = new SpeechRecognitionAPI();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setIsListeningTopics(true);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setNewSubForm(prev => {
              const currentVal = prev.topicsRaw;
              const appended = currentVal.trim() 
                ? (currentVal.trim().endsWith(',') ? `${currentVal.trim()} ${transcript}` : `${currentVal.trim()}, ${transcript}`)
                : transcript;
              return { ...prev, topicsRaw: appended };
            });
            triggerAlert(`Dictated topics: "${transcript}"`, 'success');
          }
        };

        rec.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            triggerAlert('Microphone access is blocked. Please allow browser microphone permission.', 'error');
          } else if (event.error !== 'aborted') {
            triggerAlert(`Speech error: ${event.error}`, 'error');
          }
          setIsListeningTopics(false);
        };

        rec.onend = () => {
          setIsListeningTopics(false);
        };

        (window as any)._topicsRecognition = rec;
        rec.start();
      } catch (err) {
        console.error(err);
        triggerAlert('Could not start speech engine.', 'error');
        setIsListeningTopics(false);
      }
    }
  };

  // Fetch subject list
  const fetchSubjects = async (userId: string) => {
    try {
      const res = await fetch(`/api/subjects?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSubjects(data);
        if (data.length > 0 && !currentSubject) {
          setCurrentSubject(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch topics and plan for current subject
  const fetchSubjectDetails = async (subj: Subject) => {
    try {
      setLoading(true);
      // topics
      const topicsRes = await fetch(`/api/subjects/${subj.id}/topics`);
      if (topicsRes.ok) {
        const topicsData = await topicsRes.json();
        setTopics(topicsData);
        if (topicsData.length > 0) {
          if (!resourceTopic) setResourceTopic(topicsData[0].topic_name);
          if (!quizTopic) setQuizTopic(topicsData[0].topic_name);
        }
      }

      // plan and tasks
      const planRes = await fetch(`/api/subjects/${subj.id}/plan`);
      if (planRes.ok) {
        const data = await planRes.json();
        setActivePlan(data.plan);
        setTasks(data.tasks);
      } else {
        setActivePlan(null);
        setTasks([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Run initial loadings
  useEffect(() => {
    if (user) {
      fetchSubjects(user.id);
      fetchAnalytics();
    }
  }, [user]);

  useEffect(() => {
    if (currentSubject) {
      fetchSubjectDetails(currentSubject);
    } else {
      setTopics([]);
      setActivePlan(null);
      setTasks([]);
    }
  }, [currentSubject]);

  // Fetch Analytics & trigger insights from motivation agent
  const fetchAnalytics = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/analytics?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);

        // Call Motivation Agent with current percentage and any overdue
        const pendingCount = data.totalTasks - data.completedTasks;
        const motivRes = await fetch('/api/agents/motivation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: user.name,
            progressPercent: data.totalTasks > 0 ? Math.round((data.completedTasks / data.totalTasks) * 100) : 0,
            delayedCount: pendingCount
          })
        });
        if (motivRes.ok) {
          const motivData = await motivRes.json();
          setMotivation(motivData);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authForm.email) {
      triggerAlert('Please provide a valid email.', 'error');
      return;
    }
    setLoading(true);
    try {
      const url = authForm.isSignUp ? '/api/auth/signup' : '/api/auth/login';
      const body = authForm.isSignUp 
        ? { name: authForm.name || 'Student', email: authForm.email }
        : { email: authForm.email };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (res.ok) {
        setUser(data);
        localStorage.setItem('prepwise_user', JSON.stringify(data));
        triggerAlert(authForm.isSignUp ? 'Student Profile Created!' : 'Welcome back to PrepWise!');
      } else {
        triggerAlert(data.error || 'Authentication failed.', 'error');
      }
    } catch (err) {
      triggerAlert('Network error occurred.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Mock Google Authentication popup
  const handleGoogleAuth = () => {
    setLoading(true);
    triggerAlert('Authenticating safely via Google auth proxy...', 'info');
    setTimeout(() => {
      const mockUser = {
        id: 'usr_ggl' + Math.random().toString(36).substr(2, 6),
        name: userEmailToName(user?.email || 'kethireddyvamshikiranreddy@gmail.com'),
        email: 'kethireddyvamshikiranreddy@gmail.com',
        created_at: new Date().toISOString()
      };
      // save to db
      fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: mockUser.name, email: mockUser.email })
      }).then(res => res.json())
        .then(data => {
          setUser(data);
          localStorage.setItem('prepwise_user', JSON.stringify(data));
          triggerAlert('Google account synchronized perfectly!');
          setLoading(false);
        })
        .catch(() => {
          setUser(mockUser);
          localStorage.setItem('prepwise_user', JSON.stringify(mockUser));
          setLoading(false);
        });
    }, 1200);
  };

  function userEmailToName(email: string) {
    const parts = email.split('@')[0];
    return parts.split(/[._+-]/).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
  }

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('prepwise_user');
    setSubjects([]);
    setCurrentSubject(null);
    setActivePlan(null);
    setTasks([]);
    setMotivation(null);
    triggerAlert('Logged out of training profile.');
  };

  const handleDownloadPDF = () => {
    if (!currentSubject) return;

    try {
      // Create PDF
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });
      
      // Colors
      const primaryColor = [79, 70, 229]; // #4F46E5 (Indigo)
      const secondaryColor = [15, 23, 42]; // #0F172A (Slate)
      
      let y = 15;

      const checkPageOverflow = (lineHeight: number) => {
        if (y + lineHeight > 275) {
          doc.addPage();
          y = 15;
          drawFooter();
        }
      };

      const drawFooter = () => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // Slate 400
        doc.text(`PrepWise Study Planner Report & Diagnostic Summary Dashboard`, 15, 287);
        doc.text(`Page ${doc.getNumberOfPages()}`, 195, 287, { align: 'right' });
      };

      // 1. HEADER ROW 
      doc.setFillColor(79, 70, 229);
      doc.rect(15, y, 180, 26, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text('PREPWISE STUDY REPORT PROFILE', 22, y + 10);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(199, 210, 254);
      doc.text('Syllabus roadmap milestones, topic rating checklists, and diagnostic statistics', 22, y + 17);
      
      y += 33;

      // 2. COURSE METADATA
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('ACADEMIC INTEGRATION SUMMARY', 15, y);
      
      y += 4;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, y, 195, y);
      
      y += 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text('Active Scholar:', 15, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(user?.name || user?.email || 'N/A', 48, y);
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('Course Heading:', 105, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(currentSubject.subject_name.toUpperCase(), 142, y);

      y += 5.5;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('Exam Countdown Target:', 15, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(new Date(currentSubject.exam_date).toLocaleDateString(undefined, { dateStyle: 'long' }), 48, y);
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('Allocated Study Time:', 105, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(`${currentSubject.daily_hours} Hours Per Day`, 142, y);

      y += 10;

      // 3. DIAGNOSTICS GRIDS
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('PREPARATION PROGRESS STATE', 15, y);
      
      y += 4;
      doc.line(15, y, 195, y);
      
      y += 6;
      const gWidth = 56;
      const space = 6;
      const gx1 = 15;
      const gx2 = gx1 + gWidth + space;
      const gx3 = gx2 + gWidth + space;
      
      doc.setFillColor(248, 250, 252);
      doc.rect(gx1, y, gWidth, 18, 'F');
      doc.rect(gx2, y, gWidth, 18, 'F');
      doc.rect(gx3, y, gWidth, 18, 'F');
      
      // Grid components
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('COMPLETED SYLLABUS TASKS', gx1 + 4, y + 5.5);
      doc.setFont('helvetica', 'extrabold');
      doc.setFontSize(11);
      doc.setTextColor(79, 70, 229);
      doc.text(analytics ? `${analytics.completedTasks} / ${analytics.totalTasks} Done` : '0 / 0 Tasks', gx1 + 4, y + 12);
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('logged study budget', gx2 + 4, y + 5.5);
      doc.setFont('helvetica', 'extrabold');
      doc.setFontSize(11);
      doc.setTextColor(79, 70, 229);
      doc.text(analytics ? `${analytics.totalStudyHours} Study Hours` : '0 Hours', gx2 + 4, y + 12);
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('PREPARATION SCORE RATING', gx3 + 4, y + 5.5);
      doc.setFont('helvetica', 'extrabold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      const finishCount = topics.filter(t => t.status === 'completed' || t.status === 'mastered').length;
      const syllabusRating = topics.length > 0 ? Math.round((finishCount / topics.length) * 100) : 0;
      doc.text(`${syllabusRating}% Syllabus Done`, gx3 + 4, y + 12);

      y += 24;

      // 4. TOPIC LIST STATUS TABLE
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('SYLLABUS modular curriculum units', 15, y);
      
      y += 4;
      doc.line(15, y, 195, y);
      
      y += 6;
      if (topics.length === 0) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('No modular syllabus topics registered under this academic course.', 15, y);
        y += 8;
      } else {
        doc.setFillColor(241, 245, 249);
        doc.rect(15, y, 180, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text('Topic Name Unit Description', 18, y + 5);
        doc.text('Status Rating Level', 130, y + 5);
        
        y += 7.5;
        
        topics.forEach((tc) => {
          checkPageOverflow(8);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          doc.text(tc.topic_name, 18, y + 5);
          
          let color = [100, 116, 139];
          if (tc.status === 'mastered') color = [16, 185, 129];
          else if (tc.status === 'completed') color = [13, 148, 136];
          else if (tc.status === 'weak') color = [239, 68, 68];
          
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(color[0], color[1], color[2]);
          doc.text(tc.status.toUpperCase(), 130, y + 5);
          y += 7.5;
        });
      }

      y += 6;

      // 5. PLANNING INTELLIGENCE
      if (activePlan) {
        checkPageOverflow(20);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text('INTELLIGENT STUDY TIMELINES & SCHEDULE', 15, y);
        
        y += 4;
        doc.line(15, y, 195, y);
        y += 6;
        
        const plan = activePlan.generated_plan;
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(79, 70, 229);
        doc.text('Roadmap Strategy Guide Summary:', 15, y);
        y += 5.5;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        const splitRoad = doc.splitTextToSize(plan.roadmap || 'No core strategy generated.', 175);
        splitRoad.forEach((lineToPrint: string) => {
          checkPageOverflow(5.5);
          doc.text(lineToPrint, 15, y);
          y += 5;
        });

        y += 6;

        if (plan.weeklyGoals && plan.weeklyGoals.length > 0) {
          checkPageOverflow(25);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.text('WEEKLY DEPLOYMENT FOCUS SCHEDULE', 15, y);
          y += 5;
          doc.line(15, y, 195, y);
          y += 6;
          
          plan.weeklyGoals.forEach((wg) => {
            const goalLabel = `Goal: ${wg.goal || 'Focus curriculum and tasks.'}`;
            const targetTopics = wg.topics && wg.topics.length > 0 ? `Target Topics: ${wg.topics.join(', ')}` : '';
            const outputBlockText = targetTopics ? `${goalLabel}\n${targetTopics}` : goalLabel;
            
            const listSplits = doc.splitTextToSize(outputBlockText, 170);
            const panelHeight = (listSplits.length * 4.5) + 10;
            
            checkPageOverflow(panelHeight + 5);
            doc.setFillColor(248, 250, 252);
            doc.rect(15, y, 180, panelHeight, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.rect(15, y, 180, panelHeight, 'D');
            
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(79, 70, 229);
            doc.text(`Week ${wg.weekNumber} Target Objectives`, 19, y + 5.5);
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            doc.setTextColor(51, 65, 85);
            doc.text(listSplits, 19, y + 10);
            
            y += panelHeight + 5;
          });
        }

        y += 4;

        if (plan.revisionSchedule) {
          checkPageOverflow(20);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.text('REVISION GUIDE & RECOVERY PROCEDURES', 15, y);
          y += 5;
          doc.line(15, y, 195, y);
          y += 6;
          
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(71, 85, 105);
          const revisionSplits = doc.splitTextToSize(plan.revisionSchedule, 175);
          revisionSplits.forEach((rLine: string) => {
            checkPageOverflow(5.5);
            doc.text(rLine, 15, y);
            y += 5;
          });
        }
      }

      const countPages = doc.getNumberOfPages();
      for (let pIdx = 1; pIdx <= countPages; pIdx++) {
        doc.setPage(pIdx);
        drawFooter();
      }

      doc.save(`PrepWise_${currentSubject.subject_name.replace(/[^a-zA-Z0-9]+/g, '_')}_StudySummary.pdf`);
      triggerAlert('Academic Study Summary compiled & downloaded as PDF report!', 'success');
    } catch (e: any) {
      console.error(e);
      triggerAlert(`Could not build PDF document: ${e.message || e}`, 'error');
    }
  };

  // Create subject & generate plan instantly
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubForm.name || !newSubForm.examDate || !newSubForm.topicsRaw) {
      triggerAlert('Please fill out all subject fields.', 'error');
      return;
    }
    const parsedTopics = newSubForm.topicsRaw
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (parsedTopics.length === 0) {
      triggerAlert('Please add at least one topic for planning.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          subjectName: newSubForm.name,
          examDate: newSubForm.examDate,
          dailyHours: newSubForm.dailyHours,
          topics: parsedTopics
        })
      });

      if (res.ok) {
        const newSub = await res.json();
        setSubjects(prev => [newSub, ...prev]);
        setCurrentSubject(newSub);
        
        // Modal reset
        setNewSubForm({ name: '', examDate: '', dailyHours: 2, topicsRaw: '' });
        triggerAlert('Subject registered. Triggering Study Planner Agent...');
        
        // Fire plan generator immediately
        const planRes = await fetch(`/api/subjects/${newSub.id}/plan`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user?.id })
        });
        if (planRes.ok) {
          const planData = await planRes.json();
          setActivePlan(planData.plan);
          setTasks(planData.tasks);
          fetchAnalytics();
          triggerAlert('Personalized AI study schedule designed successfully!', 'success');
        } else {
          triggerAlert('Topic registered, but plan generation failed.', 'error');
        }
      } else {
        const errorData = await res.json();
        triggerAlert(errorData.error || 'Failed to register topic.', 'error');
      }
    } catch (err) {
      triggerAlert('Network error during topic generation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Delete subject
  const handleDeleteSubject = async (sid: string) => {
    if (!confirm('Are you sure you want to remove this subject and all its plans?')) return;
    try {
      const res = await fetch(`/api/subjects/${sid}`, { method: 'DELETE' });
      if (res.ok) {
        setSubjects(prev => prev.filter(s => s.id !== sid));
        if (currentSubject?.id === sid) {
          setCurrentSubject(null);
        }
        triggerAlert('Subject and relevant stats removed.');
        fetchAnalytics();
      }
    } catch (err) {
      triggerAlert('Deletion failed.', 'error');
    }
  };

  // Toggle tasks completion
  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentCompleted })
      });
      if (res.ok) {
        const updatedTask = await res.json();
        setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
        registerStudyActivity();
        
        // Also update topic status on frontend in the local list
        if (currentSubject) {
          const topicsRes = await fetch(`/api/subjects/${currentSubject.id}/topics`);
          if (topicsRes.ok) {
            const topicsData = await topicsRes.json();
            setTopics(topicsData);
          }
        }
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Progress tracking agent execution
  const runProgressAnalyzerLocal = async () => {
    if (!activePlan || !currentSubject) return;
    setLoading(true);
    try {
      const res = await fetch('/api/agents/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: activePlan.id,
          subjectName: currentSubject.subject_name,
          currentDay: 'Day 3' // using a test current day offset
        })
      });
      if (res.ok) {
        const analysis = await res.json();
        setProgressAnalysis(analysis);
        triggerAlert('Progress analysis completed by agent!', 'success');
      }
    } catch (err) {
      triggerAlert('Analysis agent failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Resource finder agent execution
  const loadResources = async () => {
    if (!resourceTopic || !currentSubject) {
      triggerAlert('Please select a topic to search resources.', 'error');
      return;
    }
    setResourcesLoading(true);
    setResources([]);
    try {
      const res = await fetch('/api/agents/find-resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicName: resourceTopic,
          subjectName: currentSubject.subject_name
        })
      });
      if (res.ok) {
        const data = await res.json();
        setResources(data);
        triggerAlert('Live coordinates resolved by resource finder!', 'success');
      }
    } catch (err) {
      triggerAlert('Resource finder failed.', 'error');
    } finally {
      setResourcesLoading(false);
    }
  };

  // Quiz generator execution
  const loadQuiz = async () => {
    if (!quizTopic || !currentSubject) {
      triggerAlert('Select a topic to start quiz.', 'error');
      return;
    }
    setQuizLoading(true);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    try {
      const res = await fetch('/api/agents/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicName: quizTopic,
          subjectName: currentSubject.subject_name
        })
      });
      if (res.ok) {
        const data = await res.json();
        setQuizQuestions(data);
        triggerAlert('Custom 5-question exam designed!');
      }
    } catch (err) {
      triggerAlert('Quiz generation agent failed.', 'error');
    } finally {
      setQuizLoading(false);
    }
  };

  // Submit Quiz and Log result
  const handleSubmitQuiz = async () => {
    let score = 0;
    quizQuestions.forEach(q => {
      const ans = quizAnswers[q.id]?.trim().toLowerCase();
      const correct = q.correctAnswer.trim().toLowerCase();
      if (ans && (correct.includes(ans) || ans.includes(correct))) {
        score += 1;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);
    registerStudyActivity();
    if (score === quizQuestions.length && quizQuestions.length > 0) {
      setHasPerfectQuiz(true);
      triggerAlert('Flawless Victory! Perfect Quiz score recorded and Badge awarded!', 'success');
    } else {
      triggerAlert(`Quiz submitted! Result: ${score}/5 logged.`);
    }

    // save result to backend
    if (user && quizTopic) {
      try {
        await fetch('/api/quizzes/results', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            score,
            totalQuestions: quizQuestions.length,
            topic: quizTopic
          })
        });
        fetchAnalytics();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Recalculate and Replan using Smart Replanning Agent
  const triggerReplanningAgent = async () => {
    if (!user || !currentSubject || !activePlan) return;
    setReplanLoading(true);
    try {
      const res = await fetch('/api/agents/replan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          subjectId: currentSubject.id,
          planId: activePlan.id,
          daysRemaining: smartReplanConfig.daysRemaining,
          dailyHours: smartReplanConfig.dailyHours
        })
      });

      if (res.ok) {
        const data = await res.json();
        setActivePlan(data.plan);
        setTasks(data.tasks);
        setHasReplanned(true);
        registerStudyActivity();
        setSmartReplanConfig(prev => ({ ...prev, show: false }));
        setProgressAnalysis(null);
        triggerAlert('Study Plan optimized & updated for remaining goals!', 'success');
        fetchAnalytics();
      }
    } catch (err) {
      triggerAlert('Schedule optimizer failed.', 'error');
    } finally {
      setReplanLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-200">
      
      {/* Dynamic Alerts */}
      {alert && (
        <AlertBanner
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Outer Login Overlay */}
      {!user ? (
        <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-slate-50">
          <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-100/40 to-transparent blur-3xl rounded-full" />
          
          <div className="w-full max-w-md relative bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
            <div className="flex flex-col items-center mb-8">
              <div className="bg-indigo-600 p-4 rounded-2xl mb-4 shadow-xl shadow-indigo-200/50">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight text-center">
                PrepWise <span className="text-indigo-600">AI</span>
              </h1>
              <p className="text-sm text-slate-500 mt-1.5 text-center font-medium">
                Autonomous study planner and agent supervisor
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {authForm.isSignUp && (
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">Student Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Liam Smith"
                    value={authForm.name}
                    onChange={e => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all placeholder:text-slate-400 text-slate-800"
                  />
                </div>
              )}
              
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">Primary Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@university.edu"
                  value={authForm.email}
                  onChange={e => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all placeholder:text-slate-400 text-slate-800"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-100 transition-all text-sm mt-2"
              >
                {loading ? 'Creating workspace...' : authForm.isSignUp ? 'Create Student Workspace' : 'Enter Study Dashboard'}
              </button>
            </form>

            <div className="relative flex items-center justify-center my-6">
              <span className="absolute px-3 text-xs uppercase text-slate-400 bg-white font-semibold tracking-widest">or</span>
              <div className="w-full border-t border-slate-200" />
            </div>

            <button
              onClick={handleGoogleAuth}
              type="button"
              className="w-full cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 font-bold py-3 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-3 text-slate-705"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.463 0 4.113 1.016 5.056 1.916l3.241-3.111C18.423 1.157 15.539 0 12.24 0 5.466 0 0 5.373 0 12s5.466 12 12.24 12c7.091 0 11.802-4.886 11.802-12 0-.814-.084-1.432-.188-1.714H12.24z"/>
              </svg>
              Login with Google Authority
            </button>

            <div className="text-center mt-6">
              <button
                onClick={() => setAuthForm(prev => ({ ...prev, isSignUp: !prev.isSignUp }))}
                className="text-xs text-indigo-600 font-bold hover:underline"
              >
                {authForm.isSignUp ? 'Already registered? Login directly' : 'First time here? Sign up as a new student'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col md:flex-row">
          
          {/* Main Navigation Sidebar */}
          <aside className="w-full md:w-64 bg-white border-r border-slate-200 shrink-0 flex flex-col">
            <div className="p-6 border-b border-slate-200 flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl border border-indigo-100 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">PrepWise <span className="text-indigo-600">AI</span></h2>
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Active Workspace
                </span>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                Dashboard Overview
              </button>

              <button
                onClick={() => setActiveTab('planner')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'planner'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4" />
                  Study Schedule
                </div>
                {activePlan && (
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200 font-mono dark:bg-indigo-950/80 dark:text-indigo-400 dark:border-indigo-900/50">Dynamic Plan</span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('resources')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'resources'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <Video className="w-4 h-4" />
                Resource Recommendation
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <Award className="w-4 h-4" />
                Quiz Generator
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'analytics'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                Dashboard & Analytics
              </button>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                >
                  <div className="flex items-center gap-3">
                    {theme === 'light' ? (
                      <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Theme: {theme === 'light' ? 'Light' : 'Dark'}</span>
                  </div>
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                    <div className={`w-3 h-3 rounded-full bg-white transition-transform duration-200 transform ${theme === 'dark' ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </button>
              </div>
            </nav>

            {/* User card at bottom */}
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shrink-0">
                  {user.name.charAt(0)}
                </div>
                <div className="truncate flex-1">
                  <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full cursor-pointer flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-705 transition-all font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </aside>

          {/* Main Panels Area */}
          <main className="flex-1 flex flex-col bg-slate-50 overflow-y-auto">
            
            {/* Context bar / Subject Selector */}
            <header className="px-6 py-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Target Subject:</span>
                {subjects.length > 0 ? (
                  <select
                    value={currentSubject?.id || ''}
                    onChange={e => {
                      const sel = subjects.find(s => s.id === e.target.value);
                      if (sel) {
                        setCurrentSubject(sel);
                      }
                    }}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-1.5 text-sm font-semibold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.subject_name}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-semibold text-rose-500">Register a subject to generate your custom AI plan</span>
                )}
              </div>
              
              <div className="flex items-center gap-3 text-xs bg-indigo-50/50 px-3 py-2 rounded-xl border border-indigo-100 max-w-xs justify-between">
                <span className="text-indigo-800 font-bold">Exam Target:</span>
                <span className="text-indigo-600 font-bold flex items-center gap-1.5 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-indigo-505 text-indigo-600" />
                  {currentSubject ? new Date(currentSubject.exam_date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'No Subject'}
                </span>
              </div>
            </header>

            {/* Standard Loader */}
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin" />
                  <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center shadow-sm">
                    <Brain className="w-6 h-6 text-indigo-600 animate-pulse" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800 tracking-tight">Syncing agent memory banks...</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">Please wait while Agent is running computations</p>
              </div>
            ) : (
              <div className="p-6 flex-1 max-w-7xl w-full mx-auto">
                <AnimatePresence mode="wait">
                  
                  {/* --- TAB 1: DASHBOARD --- */}
                  {activeTab === 'dashboard' && (
                    <motion.div
                      key="dashboard"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      {/* Daily Inspiration / Motivation widget */}
                      {motivation && (
                        <div className="bg-gradient-to-r from-indigo-50/70 via-indigo-50/10 to-white border border-indigo-100 rounded-3xl p-6 relative overflow-hidden">
                          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full" />
                          <div className="flex items-start gap-4">
                            <div className="bg-indigo-100 p-3 rounded-2xl border border-indigo-200 mt-1 shrink-0">
                              <Sparkles className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div className="space-y-3 flex-1">
                              <div>
                                <span className="text-[10px] text-indigo-600 uppercase font-bold tracking-widest block mb-0.5">Motivational Stream</span>
                                <h3 className="text-lg font-bold leading-snug text-slate-800">"{motivation.motivationalMessage}"</h3>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-205 border-slate-200">
                                <div className="flex gap-2.5 items-start">
                                  <Lightbulb className="w-4 h-4 text-amber-550 text-amber-600 shrink-0 mt-0.5" />
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-700">Productivity Hack</h4>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{motivation.productivityTip}</p>
                                  </div>
                                </div>
                                <div className="flex gap-2.5 items-start">
                                  <BookOpenCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-700">Exam Strategy Advice</h4>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{motivation.testAdvice}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Main grid: Left Subject creation, Right quick status */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Topic Registration Module */}
                        <div className="lg:col-span-4 space-y-6">
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-bold tracking-tight text-slate-800 mb-1 flex items-center gap-2">
                              <Layers className="w-5 h-5 text-indigo-600" /> Register Subject
                            </h3>
                            <p className="text-xs text-slate-500 mb-6">Setup study metrics and let the model coordinate lists.</p>

                            <form onSubmit={handleCreateSubject} className="space-y-4">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 flex items-center justify-between">
                                  <span>Subject Title</span>
                                  {isSpeechSupported && (
                                    <span className="text-[9px] text-slate-400 normal-case flex items-center gap-1 font-medium">
                                      {isListeningSubject ? (
                                        <span className="flex items-center gap-1 text-rose-500 animate-pulse font-semibold">
                                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                                          Listening...
                                        </span>
                                      ) : (
                                        <span className="text-slate-400">Dictate hands-free</span>
                                      )}
                                    </span>
                                  )}
                                </label>
                                <div className="relative">
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Advanced Calculus, OS Concepts"
                                    value={newSubForm.name}
                                    onChange={e => setNewSubForm(prev => ({ ...prev, name: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-11 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all placeholder:text-slate-400 text-slate-800"
                                  />
                                  {isSpeechSupported ? (
                                    <button
                                      type="button"
                                      onClick={toggleSpeechSubject}
                                      className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg cursor-pointer transition-colors ${
                                        isListeningSubject 
                                          ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700' 
                                          : 'text-slate-400 hover:bg-slate-100 hover:text-indigo-600'
                                      }`}
                                      title={isListeningSubject ? 'Stop recording Subject Title' : 'Dictate Subject Title'}
                                    >
                                      {isListeningSubject ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled
                                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-200 cursor-not-allowed"
                                      title="Speech recognition not supported in this browser"
                                    >
                                      <Mic className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Exam Date</label>
                                  <input
                                    type="date"
                                    required
                                    value={newSubForm.examDate}
                                    onChange={e => setNewSubForm(prev => ({ ...prev, examDate: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all text-slate-800"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Study Hours/Day</label>
                                  <input
                                    type="number"
                                    required
                                    min="1"
                                    max="12"
                                    value={newSubForm.dailyHours}
                                    onChange={e => setNewSubForm(prev => ({ ...prev, dailyHours: parseInt(e.target.value) || 2 }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all text-slate-800"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 flex items-center justify-between">
                                  <span>Topics (Comma separated)</span>
                                  {isSpeechSupported && (
                                    <span className="text-[9px] text-slate-400 normal-case flex items-center gap-1 font-medium">
                                      {isListeningTopics ? (
                                        <span className="flex items-center gap-1 text-rose-500 animate-pulse font-semibold">
                                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                                          Listening...
                                        </span>
                                      ) : (
                                        <span className="text-slate-400">Dictate hands-free</span>
                                      )}
                                    </span>
                                  )}
                                </label>
                                <div className="relative">
                                  <textarea
                                    required
                                    rows={3}
                                    placeholder="e.g. Limits, Derivatives, Integrals, Taylor Series"
                                    value={newSubForm.topicsRaw}
                                    onChange={e => setNewSubForm(prev => ({ ...prev, topicsRaw: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-11 py-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all placeholder:text-slate-400 text-slate-800 resize-none"
                                  />
                                  {isSpeechSupported ? (
                                    <button
                                      type="button"
                                      onClick={toggleSpeechTopics}
                                      className={`absolute right-3 top-3 p-2 rounded-lg cursor-pointer transition-colors ${
                                        isListeningTopics 
                                          ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700' 
                                          : 'text-slate-400 hover:bg-slate-100 hover:text-indigo-600'
                                      }`}
                                      title={isListeningTopics ? 'Stop recording Topics' : 'Dictate Topics'}
                                    >
                                      {isListeningTopics ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled
                                      className="absolute right-3 top-3 p-2 rounded-lg text-slate-200 cursor-not-allowed"
                                      title="Speech recognition not supported in this browser"
                                    >
                                      <Mic className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-400 mt-1 block leading-relaxed">Separated topics are registered individually inside our Relational Schema.</span>
                              </div>

                              <button
                                type="submit"
                                className="w-full cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-100 transition-all text-sm mt-2 flex items-center justify-center gap-2"
                              >
                                {loading ? 'Planning...' : 'Generate Roadmap Plan'}
                              </button>
                            </form>
                          </div>

                          {/* Quick subjects roster list */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Registered Subjects</h3>
                            {subjects.length === 0 ? (
                              <p className="text-xs text-slate-400 italic font-medium">No subject courses registered. Let's create one above!</p>
                            ) : (
                              <div className="space-y-2">
                                {subjects.map(s => (
                                  <div
                                    key={s.id}
                                    className={`p-3 rounded-xl border flex items-center justify-between group transition-all cursor-pointer ${
                                      currentSubject?.id === s.id ? 'bg-indigo-50/50 border-indigo-200' : 'bg-white border-slate-200 hover:bg-slate-50'
                                    }`}
                                    onClick={() => setCurrentSubject(s)}
                                  >
                                    <div>
                                      <h4 className="text-xs font-bold text-slate-800">{s.subject_name}</h4>
                                      <p className="text-[10px] text-slate-500 mt-0.5">{s.daily_hours} hrs/day • Target: {new Date(s.exam_date).toLocaleDateString(undefined, { dateStyle: 'short' })}</p>
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSubject(s.id);
                                      }}
                                      className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 p-1 bg-white border border-slate-200 rounded transition-all"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Roster summary, topics, and micro-analytics */}
                        <div className="lg:col-span-8 space-y-6">
                          
                          {currentSubject && (
                            <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
                              <div className="space-y-1">
                                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                  <FileText className="w-4.5 h-4.5 text-indigo-600" />
                                  Study Report Compiler
                                </h3>
                                <p className="text-xs text-slate-500">
                                  Export your registered subject specifications, syllabus task analytics, and AI study schedules directly into an elegant, formatted PDF dossier.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={handleDownloadPDF}
                                className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-100 whitespace-nowrap shrink-0"
                              >
                                <Download className="w-4 h-4" />
                                Download Study Summary
                              </button>
                            </div>
                          )}
                          
                          {/* Bento Grid layout representing quick stats summary */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Completed Goals</span>
                              <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-3xl font-extrabold text-slate-800">
                                  {analytics ? `${analytics.completedTasks}/${analytics.totalTasks}` : '0/0'}
                                </span>
                                <span className="text-xs text-indigo-600 font-bold">Tasks</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                                <div
                                  className="bg-indigo-650 bg-indigo-650 bg-indigo-600 h-full rounded-full transition-all duration-500"
                                  style={{ width: `${analytics && analytics.totalTasks > 0 ? (analytics.completedTasks / analytics.totalTasks) * 100 : 0}%` }}
                                />
                              </div>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Estimated Study Time</span>
                              <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-3xl font-extrabold text-slate-800">
                                  {analytics ? analytics.totalStudyHours : 0}
                                </span>
                                <span className="text-xs text-indigo-600 font-bold">Hours</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block mt-2 font-medium">Total session hours logged so far</span>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Preparation Health</span>
                              <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-3xl font-extrabold text-slate-800">
                                  {topics.length > 0 ? Math.round((topics.filter(t => t.status === 'completed' || t.status === 'mastered').length / topics.length) * 100) : 0}%
                                </span>
                                <span className="text-xs text-green-600 font-bold">Mastery</span>
                              </div>
                              <span className="text-[10px] text-slate-405 text-slate-400 block mt-2 font-medium">Based on topics completed or mastered</span>
                            </div>
                          </div>

                          {/* Interactive Subject Topic Checklist */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-bold tracking-tight text-slate-800 mb-1">
                              Subject Covered Topics
                            </h3>
                            <p className="text-xs text-slate-500 mb-4">Relational topics registered under {currentSubject?.subject_name || 'No subject'}. Complete quizzes to adjust mastery automatically.</p>
                            
                            {topics.length === 0 ? (
                              <div className="p-8 border border-dashed border-slate-200 rounded-2xl text-center text-slate-500">
                                <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                                <p className="text-xs font-semibold text-slate-450">No topics registered yet.</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {topics.map(t => (
                                  <div key={t.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-700">{t.topic_name}</span>
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider border ${
                                      t.status === 'mastered' ? 'bg-emerald-50 text-emerald-700 border-emerald-250 border-emerald-200' :
                                      t.status === 'weak' ? 'bg-rose-50 text-rose-700 border-rose-250 border-rose-200' :
                                      t.status === 'completed' ? 'bg-teal-50 text-teal-700 border-teal-250 border-teal-200' :
                                      'bg-white text-slate-500 border-slate-200'
                                    }`}>
                                      {t.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Quick Overview of study schedule if plan generated */}
                          {activePlan && (
                            <div className="bg-gradient-to-r from-indigo-50/50 to-white p-6 rounded-3xl border border-indigo-100 flex items-center justify-between gap-4">
                              <div className="space-y-1">
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">AI Study Plan Created</h3>
                                <p className="text-xs text-slate-500">Detailed roadmap ready with {tasks.length} subtasks to trace milestones.</p>
                              </div>
                              <button
                                onClick={() => setActiveTab('planner')}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-100"
                              >
                                View Detailed Roadmap <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* --- TAB 2: STUDY SCHEDULE & PLANNING --- */}
                  {activeTab === 'planner' && (
                    !activePlan ? (
                      <motion.div
                        key="planner-empty"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TabEmptyState
                          icon={<Calendar className="w-8 h-8" />}
                          title="Study Planner and Schedule Locked"
                          description="Please first define and register a Course Subject on the Dashboard to dynamically build, calculate, and coordinate your AI-powered interactive study schedule workbench."
                          actionText="Create Course Subject"
                          onAction={() => setActiveTab('dashboard')}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="planner"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                            <Layers className="w-6 h-6 text-indigo-600 animate-pulse" /> AI Study Schedule Workbench
                          </h2>
                          <p className="text-xs text-slate-500 mt-1">Check scheduled study hours, tick off tasks, or recalculate coordinates dynamically.</p>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <button
                            onClick={runProgressAnalyzerLocal}
                            className="cursor-pointer bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-semibold py-2.5 px-4 rounded-xl transition-all flex items-center gap-2 text-slate-700 shadow-sm"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Run Progress Monitor
                          </button>
                          
                          <button
                            onClick={() => setSmartReplanConfig(prev => ({ ...prev, show: true }))}
                            className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
                          >
                            <Sliders className="w-3.5 h-3.5" /> Smart Replan
                          </button>
                        </div>
                      </div>

                      {/* Intelligent Replanner Modal Config */}
                      {smartReplanConfig.show && (
                        <div className="bg-gradient-to-r from-teal-50/70 via-teal-50/20 to-white border border-teal-200 p-6 rounded-3xl space-y-4">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-teal-600" />
                            <div>
                              <h3 className="text-sm font-bold text-slate-800">Smart replanning / schedule optimization parameterization</h3>
                              <p className="text-xs text-slate-500 mt-0.5">Missed tasks? Fall behind? Let the Optimization Agent reschedule outstanding topics seamlessly.</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                            <div>
                              <label className="text-xs font-bold text-slate-600 block mb-1">Days Remaining until Exam</label>
                              <input
                                type="number"
                                min="1"
                                className="bg-white border border-slate-200 py-2 px-3 rounded-lg text-xs text-slate-800 w-full"
                                value={smartReplanConfig.daysRemaining}
                                onChange={e => setSmartReplanConfig(prev => ({ ...prev, daysRemaining: parseInt(e.target.value) || 7 }))}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-600 block mb-1">Desired daily study hours limit</label>
                              <input
                                type="number"
                                min="1"
                                className="bg-white border border-slate-200 py-2 px-3 rounded-lg text-xs text-slate-800 w-full"
                                value={smartReplanConfig.dailyHours}
                                onChange={e => setSmartReplanConfig(prev => ({ ...prev, dailyHours: parseInt(e.target.value) || 2 }))}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2">
                            <button
                              disabled={replanLoading}
                              onClick={triggerReplanningAgent}
                              className="cursor-pointer bg-teal-605 bg-teal-600 hover:bg-teal-700 font-bold py-2 px-4 rounded-lg text-xs text-white flex items-center gap-2"
                            >
                              {replanLoading ? 'Recalculating plan...' : 'Confirm schedule optimization'}
                            </button>
                            <button
                              onClick={() => setSmartReplanConfig(prev => ({ ...prev, show: false }))}
                              className="cursor-pointer bg-white border border-slate-200 text-xs py-2 px-3 rounded-lg text-slate-650 text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Display Progress Monitor Reports */}
                      {progressAnalysis && (
                        <div className="bg-white p-6 rounded-3xl border border-indigo-100 shadow-md space-y-4">
                          <div className="flex items-start justify-between border-b border-slate-200 pb-4 border-b">
                            <div className="flex gap-2.5 items-center">
                              <Brain className="w-5 h-5 text-indigo-650 text-indigo-600" />
                              <h3 className="text-sm font-bold text-slate-800">Agent Progress Analysis Diagnostic Report</h3>
                            </div>
                            <button
                              onClick={() => setProgressAnalysis(null)}
                              className="text-[10px] bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded cursor-pointer"
                            >
                              Close Diagnostic
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-3">
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                <h4 className="text-xs font-bold text-slate-700">Bottleneck & Hurdle Diagnosis</h4>
                                <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{progressAnalysis.analysis}</p>
                              </div>
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                <h4 className="text-xs font-bold text-slate-700">Revised Study Timeline Summary</h4>
                                <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{progressAnalysis.newTimelineSummary}</p>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="bg-rose-55 pt-4 bg-rose-50/50 p-4 rounded-2xl border border-rose-100">
                                <h4 className="text-xs font-bold text-rose-700 flex items-center gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Delay / Overdue Checklist
                                </h4>
                                {progressAnalysis.delayedTasks.length === 0 ? (
                                  <p className="text-[10px] text-green-700 font-bold mt-2">Zero delayed tasks. Perfect trace!</p>
                                ) : (
                                  <ul className="space-y-1.5 mt-2.5 text-[10px] text-rose-800 font-medium">
                                    {progressAnalysis.delayedTasks.map((t: string, i: number) => (
                                      <li key={i} className="flex gap-1.5">
                                        <span className="text-rose-650 text-rose-600 font-extrabold uppercase">Overdue:</span>
                                        <span className="truncate">{t}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div className="bg-emerald-55 bg-green-50/50 p-4 rounded-2xl border border-green-101 border-green-100">
                                <h4 className="text-xs font-bold text-green-700">Action Recovery Steps</h4>
                                <ol className="space-y-2 mt-2 text-[10px] text-green-800 list-decimal pl-4 leading-relaxed font-semibold">
                                  {progressAnalysis.recoverySteps.map((step: string, i: number) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Main planner screen splits into Roadmap & Tasks */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Plan High-Level Roadmap and revision */}
                        <div className="lg:col-span-5 space-y-6">
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                            <h3 className="text-sm font-bold text-slate-700 mb-1 uppercase tracking-wider">Plan Strategic Roadmap</h3>
                            <div className="text-xs text-slate-6s bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-700 font-medium leading-relaxed">
                              {activePlan.generated_plan.roadmap}
                            </div>
                            
                            <h3 className="text-sm font-bold text-slate-705 text-slate-704 text-slate-700 mb-1 uppercase tracking-wider">Fast-Track Revision Guide</h3>
                            <div className="text-xs text-slate-6s bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-700 font-medium leading-relaxed">
                              {activePlan.generated_plan.revisionSchedule}
                            </div>
                          </div>

                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                            <h3 className="text-sm font-bold text-slate-700 mb-1 uppercase tracking-wider">Weekly Goals Milestones</h3>
                            <div className="space-y-3">
                              {activePlan.generated_plan.weeklyGoals.map((g, i) => (
                                <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl relative overflow-hidden">
                                  <span className="absolute right-3 top-3 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded font-mono">Week {g.weekNumber}</span>
                                  <h4 className="text-xs font-bold text-slate-800 pr-16 leading-relaxed">{g.goal}</h4>
                                  <div className="flex flex-wrap gap-1.5 mt-3">
                                    {g.topics.map((t, idx) => (
                                      <span key={idx} className="text-[9px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold font-mono">{t}</span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Interactive Tasks Checklist */}
                        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                          <h3 className="text-sm font-bold text-slate-705 text-slate-700 mb-1 uppercase tracking-wider">Chronological Study Checklist</h3>
                          {tasks.length === 0 ? (
                            <p className="text-xs text-slate-400 italic font-medium">Plan logged, but no daily tasks found. Restart plan below.</p>
                          ) : (
                            <div className="space-y-2">
                              {tasks.map(t => (
                                <div
                                  key={t.id}
                                  onClick={() => handleToggleTask(t.id, t.completed)}
                                  className={`p-3.5 border rounded-xl flex items-start gap-3 cursor-pointer hover:border-indigo-200 hover:bg-slate-50 transition-all select-none ${
                                    t.completed ? 'opacity-60 border-slate-200 bg-slate-50' : 'border-slate-200 bg-slate-50/50'
                                  }`}
                                >
                                  {t.completed ? (
                                    <CheckSquare className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-xs font-bold leading-relaxed truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{t.task_name}</p>
                                    <div className="flex items-center gap-3 mt-1.5">
                                      <span className="text-[9px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.2 rounded">{t.due_date}</span>
                                      <span className="text-[9px] font-mono text-slate-500 shrink-0 font-medium">Topic: {t.topic_name}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    </motion.div>
                    )
                  )}

                  {/* --- TAB 3: LEARNING RESOURCES (GROUNDED) --- */}
                  {activeTab === 'resources' && (
                    subjects.length === 0 ? (
                      <motion.div
                        key="resources-empty"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TabEmptyState
                          icon={<Video className="w-8 h-8" />}
                          title="Resource Recommendations Locked"
                          description="Register a Course Subject and its primary topics on the Dashboard to let the Recommendation Agent scan the live internet for tutorials, documentations, and worksheets."
                          actionText="Create Course Subject"
                          onAction={() => setActiveTab('dashboard')}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="resources"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                          <Video className="w-6 h-6 text-indigo-600" /> Grounded Resource Recommendation Agent
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">Select a topic. The agent searches the live internet to locate high-quality tutorials, articles, documentation, and exercises.</p>
                      </div>

                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="flex-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Configure target study topic</label>
                            {topics.length > 0 ? (
                              <select
                                value={resourceTopic}
                                onChange={e => setResourceTopic(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-all text-slate-850"
                              >
                                {topics.map(t => (
                                  <option key={t.id} value={t.topic_name}>{t.topic_name}</option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-xs text-rose-500 font-bold">Please register course topics first.</p>
                            )}
                          </div>
                          
                          <button
                            onClick={loadResources}
                            disabled={resourcesLoading || topics.length === 0}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all h-full self-end flex items-center gap-2 mt-4 sm:mt-0 cursor-pointer shadow-md shadow-indigo-100"
                          >
                            <Search className="w-4 h-4" /> Locate Grounded References
                          </button>
                        </div>

                        {resourcesLoading && (
                          <div className="py-12 text-center flex flex-col items-center">
                            <div className="w-10 h-10 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mb-3" />
                            <p className="text-xs font-semibold text-indigo-600">Executing grounded web searches & filtering academic pools...</p>
                          </div>
                        )}

                        {!resourcesLoading && resources.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {resources.map((resItem, i) => (
                              <div key={i} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3 flex flex-col justify-between hover:border-indigo-200 hover:shadow-md hover:bg-white transition-all">
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase font-bold tracking-wider border ${
                                      resItem.type === 'video' ? 'bg-rose-50 text-rose-700 border-rose-250 border-rose-200' :
                                      resItem.type === 'article' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                      resItem.type === 'documentation' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                      'bg-teal-50 text-teal-700 border-teal-200'
                                    }`}>
                                      {resItem.type}
                                    </span>
                                    {resItem.durationOrLength && (
                                      <span className="text-[10px] text-slate-505 text-slate-550 font-mono italic">{resItem.durationOrLength}</span>
                                    )}
                                  </div>
                                  <h4 className="text-xs font-extrabold text-slate-800 leading-normal pr-4">{resItem.title}</h4>
                                  <p className="text-xs text-slate-605 text-slate-600 leading-relaxed font-medium">{resItem.description}</p>
                                </div>

                                <a
                                  href={resItem.url}
                                  target="_blank"
                                  referrerPolicy="no-referrer"
                                  className="w-full text-center py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-indigo-700 transition-all flex items-center justify-center gap-2"
                                >
                                  Open Resource Link <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                    )
                  )}

                  {/* --- TAB 4: MOCK TEST & QUIZ GENERATOR --- */}
                  {activeTab === 'quiz' && (
                    subjects.length === 0 ? (
                      <motion.div
                        key="quiz-empty"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TabEmptyState
                          icon={<Award className="w-8 h-8" />}
                          title="Interactive Mock Arena Locked"
                          description="Register a Course Subject and set its primary topics on the Dashboard to unlock customized, 5-question mock testing calibrated by our AI."
                          actionText="Create Course Subject"
                          onAction={() => setActiveTab('dashboard')}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="quiz"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                          <Award className="w-6 h-6 text-indigo-600" /> Interactive Mock Arena Agent
                        </h2>
                        <p className="text-xs text-slate-505 text-slate-500 mt-1">Challenge yourself with a custom 5-question exam automatically scoped on any subject topic. Results calibrate subject mastery.</p>
                      </div>

                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="flex-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Select Target Topic</label>
                            {topics.length > 0 ? (
                              <select
                                value={quizTopic}
                                onChange={e => setQuizTopic(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-all text-slate-800"
                              >
                                {topics.map(t => (
                                  <option key={t.id} value={t.topic_name}>{t.topic_name}</option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-xs text-rose-500 font-bold">Please register course topics first.</p>
                            )}
                          </div>
                          
                          <button
                            onClick={loadQuiz}
                            disabled={quizLoading || topics.length === 0}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all h-full self-end flex items-center gap-2 mt-4 sm:mt-0 cursor-pointer shadow-md shadow-indigo-100"
                          >
                            <Brain className="w-4 h-4" /> Generate Custom Quiz
                          </button>
                        </div>

                        {quizLoading && (
                          <div className="py-12 text-center flex flex-col items-center">
                            <div className="w-10 h-10 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mb-3" />
                            <p className="text-xs font-semibold text-indigo-600">Synthesizing comprehensive Multiple Choice, Coding Problems, and Concept Checks...</p>
                          </div>
                        )}

                        {!quizLoading && quizQuestions.length > 0 && (
                          <div className="space-y-6 mt-6">
                            
                            {/* Renders each target question */}
                            {quizQuestions.map((q, idx) => (
                              <div key={q.id} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                                <div className="flex justify-between items-baseline">
                                  <span className="text-[10px] font-mono text-indigo-600 font-bold">Question {idx + 1} of 5</span>
                                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                    q.type === 'mcq' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                                    q.type === 'coding' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                    'bg-purple-50 text-purple-700 border-purple-200'
                                  }`}>
                                    {q.type}
                                  </span>
                                </div>

                                <p className="text-sm font-extrabold text-slate-805 text-slate-800">{q.question}</p>

                                {/* Multiple choice option render */}
                                {q.type === 'mcq' && q.options && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                    {q.options.map((opt, oIdx) => {
                                      const isSelected = quizAnswers[q.id] === opt;
                                      return (
                                        <button
                                          key={oIdx}
                                          disabled={quizSubmitted}
                                          onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                          className={`text-left p-3 rounded-xl border text-xs transition-all select-none ${
                                            isSelected 
                                              ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-extrabold shadow-sm' 
                                              : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-600'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* Coding formulation input */}
                                {q.type === 'coding' && (
                                  <textarea
                                    disabled={quizSubmitted}
                                    rows={4}
                                    placeholder="Write your answer code or logic framework here..."
                                    value={quizAnswers[q.id] || ''}
                                    onChange={e => setQuizAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
                                  />
                                )}

                                {/* Short answer text input */}
                                {q.type === 'short' && (
                                  <input
                                    type="text"
                                    disabled={quizSubmitted}
                                    placeholder="Input conceptual answer..."
                                    value={quizAnswers[q.id] || ''}
                                    onChange={e => setQuizAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                    className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
                                  />
                                )}

                                {/* Post submission explanation reviews */}
                                {quizSubmitted && (
                                  <div className="bg-amber-50/50 p-4 rounded-xl space-y-2 border border-amber-200">
                                    <div className="flex gap-1.5 text-xs">
                                      <span className="font-extrabold text-indigo-700">Correct Target:</span>
                                      <span className="text-indigo-800 bg-white border border-indigo-100 px-2 py-0.5 rounded text-[11px] font-mono font-bold shadow-sm">{q.correctAnswer}</span>
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed font-semibold pt-1 flex items-start gap-1">
                                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                      {q.explanation}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ))}

                            {/* Dynamic Scoring result banner */}
                            {quizSubmitted && (
                              <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-3xl text-center space-y-2 shadow-sm">
                                <h3 className="text-xl font-black text-indigo-900">QUIZ COMPLETED</h3>
                                <p className="text-xs text-slate-655 text-slate-600 font-medium">Your score: <span className="text-2xl font-black text-indigo-650 text-indigo-600">{quizScore}/5</span> ({Math.round((quizScore / 5) * 100)}%) has been saved to database logs.</p>
                                <p className="text-[10px] text-slate-500 font-semibold">Related mastery indicators have calibrated dynamically.</p>
                              </div>
                            )}

                            {!quizSubmitted && (
                              <button
                                onClick={handleSubmitQuiz}
                                className="w-full cursor-pointer py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-center transition-all shadow-md text-sm shadow-indigo-100"
                              >
                                Submit Answers & Calculate Grades
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                    )
                  )}

                  {/* --- TAB 5: ANALYTICS & VISUALIZATION --- */}
                  {activeTab === 'analytics' && (
                    !analytics ? (
                      <motion.div
                        key="analytics-empty"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TabEmptyState
                          icon={<TrendingUp className="w-8 h-8" />}
                          title="Performance Metrics Locked"
                          description="Complete task items, study milestones, and quiz challenges to compile insights and visualize your weekly study trends, concept mastery indices, and pace maps."
                          actionText="Create Course Subject"
                          onAction={() => setActiveTab('dashboard')}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="analytics"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                          <TrendingUp className="w-6 h-6 text-indigo-600" /> Performance Analytics Dashboard
                        </h2>
                        <p className="text-xs text-slate-505 text-slate-505 text-slate-500 mt-1">Trace goals rate, weekly logs, averages mock metrics, and topic calibration index.</p>
                      </div>

                      {/* --- GAMIFIED MILESTONES & BADGES --- */}
                      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                              <Trophy className="w-5 h-5 text-amber-500" />
                              Syllabus Milestones & Academic Badges
                            </h3>
                            <p className="text-xs text-slate-500">
                              Earn recognition and awards by staying active and reaching top study parameters.
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-650 text-slate-605 text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
                              🏆 Unlocked: {
                                [
                                  subjects.length > 0,
                                  calculateStreak(studyDates) >= 5,
                                  hasPerfectQuiz,
                                  analytics ? analytics.completedTasks >= 5 : false,
                                  analytics ? analytics.masteredTopics.length > 0 : false,
                                  hasReplanned
                                ].filter(Boolean).length
                              } / 6
                            </span>
                            
                            <button
                              type="button"
                              onClick={simulateFiveDayStreak}
                              className="cursor-pointer bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 px-3 rounded-xl text-xs transition-all shadow-sm flex items-center gap-1.5"
                              title="Instantly simulates 5-day streak for testing"
                            >
                              <Flame className="w-4 h-4 fill-current text-white" />
                              Simulate Streak
                            </button>
                          </div>
                        </div>

                        {/* Badges Bento-style Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {[
                            {
                              id: 'syllabus-pioneer',
                              title: 'Syllabus Pioneer',
                              description: 'Register a formal study subject with curriculum course topics.',
                              metric: `${subjects.length} / 1`,
                              unlocked: subjects.length > 0,
                              icon: <BookOpen className="w-5 h-5 text-teal-600" />,
                              bgColor: 'bg-teal-50 border-teal-200',
                              fullBg: 'bg-teal-600'
                            },
                            {
                              id: 'streak-star',
                              title: 'Study Streak Star',
                              description: 'Maintain a consistent study habit for 5 consecutive days.',
                              metric: `${calculateStreak(studyDates)} / 5 days`,
                              unlocked: calculateStreak(studyDates) >= 5,
                              icon: <Flame className="w-5 h-5 text-rose-600" />,
                              bgColor: 'bg-rose-50 border-rose-200',
                              fullBg: 'bg-rose-600'
                            },
                            {
                              id: 'quiz-perfectionist',
                              title: 'Quiz Perfectionist',
                              description: 'Score a perfect 100% on any practice challenge test.',
                              metric: hasPerfectQuiz ? 'Perfect (5/5)' : 'No 5/5 yet',
                              unlocked: hasPerfectQuiz,
                              icon: <Trophy className="w-5 h-5 text-amber-600" />,
                              bgColor: 'bg-amber-50 border-amber-200',
                              fullBg: 'bg-amber-500'
                            },
                            {
                              id: 'taskmaster',
                              title: 'Academic Taskmaster',
                              description: 'Mark 5 or more study items complete in your dynamic checklist.',
                              metric: `${analytics ? analytics.completedTasks : 0} / 5 completed`,
                              unlocked: analytics ? analytics.completedTasks >= 5 : false,
                              icon: <Target className="w-5 h-5 text-indigo-600" />,
                              bgColor: 'bg-indigo-50 border-indigo-200',
                              fullBg: 'bg-indigo-600'
                            },
                            {
                              id: 'mastery-champion',
                              title: 'Mastery Champion',
                              description: 'Achieve fully Mastered concept rating on at least one study topic.',
                              metric: `${analytics ? analytics.masteredTopics.length : 0} mastered`,
                              unlocked: analytics ? analytics.masteredTopics.length > 0 : false,
                              icon: <Award className="w-5 h-5 text-emerald-600" />,
                              bgColor: 'bg-emerald-50 border-emerald-250 border-emerald-200',
                              fullBg: 'bg-emerald-600'
                            },
                            {
                              id: 'revision-scholar',
                              title: 'Revision Scholar',
                              description: 'Revise remaining schedules using AI smart optimizer agents.',
                              metric: hasReplanned ? 'Optimized' : '0 smart revisions',
                              unlocked: hasReplanned,
                              icon: <Sparkles className="w-5 h-5 text-violet-600" />,
                              bgColor: 'bg-violet-50 border-violet-200',
                              fullBg: 'bg-violet-600'
                            }
                          ].map((badge) => (
                            <motion.div
                              key={badge.id}
                              whileHover={{ scale: 1.02 }}
                              className={`rounded-2xl border p-4 flex gap-3.5 transition-all relative overflow-hidden ${
                                badge.unlocked 
                                  ? `${badge.bgColor} border border-slate-200 text-slate-800` 
                                  : 'bg-slate-50 border border-slate-100 opacity-60'
                              }`}
                            >
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                                badge.unlocked 
                                  ? 'bg-white shadow-sm' 
                                  : 'bg-slate-100 border-slate-200'
                              }`}>
                                {badge.unlocked ? badge.icon : <Lock className="w-4 h-4 text-slate-400" />}
                              </div>

                              <div className="space-y-1 w-full min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <h4 className="text-xs font-black text-slate-800 truncate">
                                    {badge.title}
                                  </h4>
                                  {badge.unlocked ? (
                                    <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 shrink-0">
                                      <Check className="w-2.5 h-2.5" /> Achieved
                                    </span>
                                  ) : (
                                    <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full font-bold shrink-0">
                                      Locked
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 leading-normal line-clamp-2">
                                  {badge.description}
                                </p>
                                <div className="pt-1.5 flex items-center justify-between text-[10px]">
                                  <span className="text-slate-400">Progress</span>
                                  <span className="font-mono font-bold text-slate-700">{badge.metric}</span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Summary left analytics indices */}
                        <div className="lg:col-span-4 space-y-6">
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                            <h3 className="text-sm font-bold text-slate-705 text-slate-700 uppercase tracking-wider">Trace Target Rates</h3>
                            
                            <div className="space-y-4">
                              <div className="flex justify-between items-baseline">
                                <span className="text-xs font-semibold text-slate-600">Total Completion Goals</span>
                                <span className="text-xs font-mono font-bold text-indigo-600">{analytics.completedTasks}/{analytics.totalTasks} Done</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-indigo-600 transition-all duration-500"
                                  style={{ width: `${analytics.totalTasks > 0 ? (analytics.completedTasks / analytics.totalTasks) * 100 : 0}%` }}
                                />
                              </div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 space-y-3">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-medium">Log Hours:</span>
                                <span className="text-slate-800 font-extrabold">{analytics.totalStudyHours} HRs</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-medium">Pending Milestones:</span>
                                <span className="text-slate-800 font-extrabold">{analytics.upcomingDeadlinesCount} Tasks</span>
                              </div>
                            </div>
                          </div>                          {/* Weak vs Mastered Roster */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Precedence Roster Map</h3>
                            
                            <div>
                              <span className="text-[10px] text-green-700 font-extrabold uppercase tracking-widest block mb-2">Mastered Concepts</span>
                              {analytics.masteredTopics.length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic font-medium">No topics marked as mastered yet. Complete quizzes perfectly to boost index.</p>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {analytics.masteredTopics.map((topic, idx) => (
                                    <span key={idx} className="text-[9px] font-mono font-bold bg-green-50 border border-green-250 border-green-200 text-green-700 px-2 py-0.5 rounded">{topic}</span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="pt-2">
                              <span className="text-[10px] text-rose-705 text-rose-700 font-extrabold uppercase tracking-widest block mb-2">Weak Focus Points</span>
                              {analytics.weakTopics.length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic font-medium">Zero weak spots recorded.</p>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {analytics.weakTopics.map((topic, idx) => (
                                    <span key={idx} className="text-[9px] font-mono font-bold bg-rose-50 border border-rose-220 border-rose-200 text-rose-700 px-2 py-0.5 rounded">{topic}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Custom SVG Analytics Graphics */}
                        <div className="lg:col-span-8 space-y-6">
                          
                          {/* Chronological completed rate trace */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                            <h3 className="text-sm font-bold text-slate-705 text-slate-700 uppercase tracking-wider">7-Day Study Completion Trace</h3>
                            <div className="h-64 flex items-end justify-between gap-2 pt-6 px-4">
                              {analytics.performanceTrendsByDay.map((d, index) => {
                                const barHeight = d.tasksCompleted > 0 ? Math.min(100, Math.round((d.tasksCompleted / 6) * 100)) : 10;
                                return (
                                  <div key={index} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end select-none">
                                    <div className="text-[10px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-all font-mono mb-1">{d.tasksCompleted} tasks</div>
                                    <div
                                      className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 hover:from-indigo-500 hover:to-indigo-300 transition-all duration-300 shadow-sm border-t border-indigo-200"
                                      style={{ height: `${barHeight}%` }}
                                    />
                                    <span className="text-[9px] text-slate-500 font-bold font-mono mt-1 text-center truncate w-full">{d.day}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Quiz Performance analytics */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                            <h3 className="text-sm font-bold text-slate-707 text-slate-700 uppercase tracking-wider">Quiz Concept Performance Index</h3>
                            <div className="space-y-4">
                              {analytics.quizPerformance.map((qp, index) => (
                                <div key={index} className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="text-slate-800 font-extrabold">{qp.topic}</span>
                                    <span className="text-indigo-650 text-indigo-600 font-black font-mono">{qp.averageScore}% avg</span>
                                  </div>
                                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                                    <div
                                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
                                      style={{ width: `${qp.averageScore}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>
                    </motion.div>
                    )
                  )}

                </AnimatePresence>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
