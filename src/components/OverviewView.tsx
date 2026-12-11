import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Layers,
} from 'lucide-react';
import { TOPICS } from '../data/topics';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { WORKED_EXAMPLES } from '../data/examples';
import { StudyProgress } from '../types/study';

interface OverviewViewProps {
  progress: StudyProgress;
  onOpenTopic: (topicId: string) => void;
  onStartTopicQuiz: (topicId: string) => void;
  onGoToTopics: () => void;
  onGoToMockExam: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  progress,
  onOpenTopic,
  onStartTopicQuiz,
  onGoToTopics,
  onGoToMockExam,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(TOPICS.map((t) => t.category)))],
    []
  );

  const filteredTopics = useMemo(
    () =>
      categoryFilter === 'All'
        ? TOPICS
        : TOPICS.filter((t) => t.category === categoryFilter),
    [categoryFilter]
  );

  const answeredCount = Object.keys(progress.quizAnswers).length;
  const correctCount = Object.values(progress.quizAnswers).filter((a) => a.isCorrect).length;
  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : null;
  const topicPct = Math.round((progress.readTopics.length / TOPICS.length) * 100);
  const latestMock = progress.mockAttempts[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-5">
            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 sm:flex">
              <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
                <path
                  d="M4 31 Q12 31 15 19 Q18 8 20 8 Q22 8 25 19 Q28 31 36 31"
                  fill="none"
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="15" cy="14" r="6" fill="none" className="stroke-amber-500/80" strokeWidth="1.6" />
                <circle cx="25" cy="14" r="6" fill="none" className="stroke-emerald-500/80" strokeWidth="1.6" />
              </svg>
            </div>

            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-sky-600 dark:text-sky-400">
                PHY 121 · RILEY &amp; HOBSON CHAPTER 16 · DIGITAL WORKBOOK
              </p>
              <h1 className="text-balance mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Probability &amp; Statistical Distributions
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Complete offline-ready reviewer for Chapter 16 covering Venn diagrams, Bayes’ theorem, combinatorics and quantum particle statistics, random variables, generating functions, discrete and continuous distributions, the central limit theorem, and covariance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
            <button
              type="button"
              onClick={onGoToTopics}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-500"
            >
              <BookOpen className="h-4 w-4" />
              Study Topics
            </button>
            <button
              type="button"
              onClick={onGoToMockExam}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
            >
              <ClipboardList className="h-4 w-4" />
              Timed Mock Exam
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Progress Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Topics Reviewed</span>
            <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {progress.readTopics.length} / {TOPICS.length}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {topicPct}% of Chapter 16 completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quiz Accuracy</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {accuracyPct !== null ? `${accuracyPct}%` : '—'}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {answeredCount} / {QUIZ_QUESTIONS.length} bank items answered
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Worked Practice</span>
            <Calculator className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {progress.completedExamples.length} / {WORKED_EXAMPLES.length}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Textbook derivations checked
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Mock Exam History</span>
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {latestMock ? `${Math.round((latestMock.correctCount / latestMock.questionCount) * 100)}%` : '—'}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {progress.mockAttempts.length} {progress.mockAttempts.length === 1 ? 'attempt' : 'attempts'} saved locally
          </p>
        </div>
      </section>

      {/* Course Topics Grid */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Chapter 16 Sections
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {QUIZ_QUESTIONS.length} practice questions across 12 textbook sections · Interactive visualizers included
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTopics.map((topic) => {
            const topicQs = QUIZ_QUESTIONS.filter((q) => q.topicId === topic.id);
            const answeredForTopic = topicQs.filter((q) => progress.quizAnswers[q.id] !== undefined);
            const correctForTopic = answeredForTopic.filter((q) => progress.quizAnswers[q.id]?.isCorrect);
            const isRead = progress.readTopics.includes(topic.id);

            return (
              <article
                key={topic.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:hover:border-[#3A4150]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-medium text-sky-600 dark:text-sky-400">
                      {topic.number} · {topic.category}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {topic.bookPages} · {topic.readMinutes} min
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {topic.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {topic.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-[#252A34]">
                  <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    Quiz: {correctForTopic.length}/{answeredForTopic.length} correct ({topicQs.length} items)
                    {isRead ? ' · Read' : ''}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartTopicQuiz(topic.id)}
                      className="whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2C313D]"
                    >
                      Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic.id)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
