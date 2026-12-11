import { useEffect, useState } from 'react';
import { Calculator, Moon, Sun } from 'lucide-react';
import { AppTab, MockExamAttempt, StudyProgress } from './types/study';
import { OverviewView } from './components/OverviewView';
import { TopicsView } from './components/TopicsView';
import { ExamplesView } from './components/ExamplesView';
import { QuizzesView } from './components/QuizzesView';
import { MockExamView } from './components/MockExamView';
import { GlossaryView } from './components/GlossaryView';
import { QuickSheetView } from './components/QuickSheetView';
import { ProbCalculatorModal } from './components/ProbCalculatorModal';

const STORAGE_KEY = 'phy081_prob_progress_v1';
const THEME_KEY = 'phy081_prob_theme';

const DEFAULT_PROGRESS: StudyProgress = {
  readTopics: [],
  completedExamples: [],
  quizAnswers: {},
  mockAttempts: [],
};

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'topics', label: 'Topics' },
  { id: 'examples', label: 'Examples' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'mock-exam', label: 'Mock Exam' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'quick-sheet', label: 'Quick Sheet' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [activeTopicId, setActiveTopicId] = useState<string>('16.1');
  const [quizTopicFilter, setQuizTopicFilter] = useState<string>('All');
  const [exampleTopicFilter, setExampleTopicFilter] = useState<string>('All');
  const [calcOpen, setCalcOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [progress, setProgress] = useState<StudyProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<StudyProgress>;
      return {
        readTopics: Array.isArray(parsed.readTopics) ? parsed.readTopics : [],
        completedExamples: Array.isArray(parsed.completedExamples) ? parsed.completedExamples : [],
        quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
        mockAttempts: Array.isArray(parsed.mockAttempts) ? parsed.mockAttempts : [],
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const handleOpenTopic = (topicId: string) => {
    setActiveTopicId(topicId);
    setActiveTab('topics');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopicQuiz = (topicId: string) => {
    setQuizTopicFilter(topicId);
    setActiveTab('quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExample = (topicId: string) => {
    setExampleTopicFilter(topicId);
    setActiveTab('examples');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleRead = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.readTopics.includes(topicId);
      return {
        ...prev,
        readTopics: exists
          ? prev.readTopics.filter((id) => id !== topicId)
          : [...prev.readTopics, topicId],
      };
    });
  };

  const handleMarkExampleComplete = (exampleId: string) => {
    setProgress((prev) => {
      if (prev.completedExamples.includes(exampleId)) return prev;
      return {
        ...prev,
        completedExamples: [...prev.completedExamples, exampleId],
      };
    });
  };

  const handleAnswerQuestion = (questionId: string, selectedIndex: number, isCorrect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: { selectedIndex, isCorrect },
      },
    }));
  };

  const handleResetTopicQuiz = (questionIds: string[]) => {
    setProgress((prev) => {
      const nextAnswers = { ...prev.quizAnswers };
      questionIds.forEach((id) => {
        delete nextAnswers[id];
      });
      return {
        ...prev,
        quizAnswers: nextAnswers,
      };
    });
  };

  const handleSaveMockAttempt = (attempt: MockExamAttempt) => {
    setProgress((prev) => ({
      ...prev,
      mockAttempts: [attempt, ...prev.mockAttempts].slice(0, 20),
    }));
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F8FAFC] text-[#0F172A] transition-colors duration-150 dark:bg-[#14171C] dark:text-[#EEF2F7]">
      {/* Top Navigation Bar (1-row 3-zone header, sticky on desktop only for mobile viewport space) */}
      <header className="z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm md:sticky md:top-0 dark:border-[#242933] dark:bg-[#171A20]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="whitespace-nowrap shrink-0 font-display text-base font-bold tracking-tight text-slate-900 dark:text-white"
          >
            PHY 124 Probability
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1.5 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'quizzes') setQuizTopicFilter('All');
                    if (item.id === 'examples') setExampleTopicFilter('All');
                    setActiveTab(item.id);
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#232730] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-slate-700" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Mobile scrollable nav strip (non-desktop only) */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200 px-4 py-2 md:hidden dark:border-[#242933]">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'quizzes') setQuizTopicFilter('All');
                  if (item.id === 'examples') setExampleTopicFilter('All');
                  setActiveTab(item.id);
                }}
                className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-7">
        {activeTab === 'overview' && (
          <OverviewView
            progress={progress}
            onOpenTopic={handleOpenTopic}
            onStartTopicQuiz={handleStartTopicQuiz}
            onGoToTopics={() => setActiveTab('topics')}
            onGoToMockExam={() => setActiveTab('mock-exam')}
          />
        )}

        {activeTab === 'topics' && (
          <TopicsView
            activeTopicId={activeTopicId}
            readTopics={progress.readTopics}
            completedExamples={progress.completedExamples}
            onSelectTopic={(id) => setActiveTopicId(id)}
            onToggleRead={handleToggleRead}
            onMarkExampleComplete={handleMarkExampleComplete}
            onStartTopicQuiz={handleStartTopicQuiz}
            onOpenExample={handleOpenExample}
          />
        )}

        {activeTab === 'examples' && (
          <ExamplesView
            key={exampleTopicFilter}
            completedExamples={progress.completedExamples}
            initialTopicFilter={exampleTopicFilter}
            onMarkExampleComplete={handleMarkExampleComplete}
          />
        )}

        {activeTab === 'quizzes' && (
          <QuizzesView
            key={quizTopicFilter}
            initialTopicId={quizTopicFilter}
            quizAnswers={progress.quizAnswers}
            onAnswerQuestion={handleAnswerQuestion}
            onResetTopicQuiz={handleResetTopicQuiz}
          />
        )}

        {activeTab === 'mock-exam' && (
          <MockExamView
            attempts={progress.mockAttempts}
            onSaveAttempt={handleSaveMockAttempt}
          />
        )}

        {activeTab === 'glossary' && <GlossaryView />}

        {activeTab === 'quick-sheet' && <QuickSheetView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-[#242933] dark:bg-[#171A20]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
            PHY 124 Study Helper · Chapter 16 Probability
          </p>
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
          >
            <Calculator className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            Prob Calc
          </button>
        </div>
      </footer>

      <ProbCalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  );
}
