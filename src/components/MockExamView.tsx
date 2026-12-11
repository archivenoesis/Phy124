import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Flag, Play, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { MockExamAttempt, QuizQuestion } from '../types/study';
import { InlineMixedMath } from './MathDisplay';

interface MockExamViewProps {
  attempts: MockExamAttempt[];
  onSaveAttempt: (attempt: MockExamAttempt) => void;
}

export const MockExamView: React.FC<MockExamViewProps> = ({ attempts, onSaveAttempt }) => {
  const [presetSize, setPresetSize] = useState<12 | 24 | 36>(12);
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [totalDuration, setTotalDuration] = useState(15 * 60);
  const [latestResult, setLatestResult] = useState<MockExamAttempt | null>(null);

  const startExam = () => {
    const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, Math.min(presetSize, QUIZ_QUESTIONS.length));
    const secs = presetSize === 12 ? 15 * 60 : presetSize === 24 ? 30 * 60 : 45 * 60;
    setExamQuestions(shuffled);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setTotalDuration(secs);
    setSecondsLeft(secs);
    setLatestResult(null);
    setPhase('running');
  };

  const submitRef = React.useRef<() => void>(() => {});

  const submitExam = () => {
    let correct = 0;
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};

    examQuestions.forEach((q) => {
      if (!topicBreakdown[q.topicId]) {
        topicBreakdown[q.topicId] = { correct: 0, total: 0 };
      }
      topicBreakdown[q.topicId].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
        topicBreakdown[q.topicId].correct += 1;
      }
    });

    const attempt: MockExamAttempt = {
      id: `mock-${Date.now()}`,
      timestamp: Date.now(),
      questionCount: examQuestions.length,
      correctCount: correct,
      durationSeconds: Math.max(1, totalDuration - secondsLeft),
      topicBreakdown,
    };

    onSaveAttempt(attempt);
    setLatestResult(attempt);
    setPhase('results');
  };

  submitRef.current = submitExam;

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0) {
      submitRef.current();
    }
  }, [phase, secondsLeft]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeQ = examQuestions[currentIdx];

  const answeredCount = useMemo(
    () => examQuestions.filter((q) => answers[q.id] !== undefined).length,
    [examQuestions, answers]
  );

  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Timed Probability Mock Exam
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Simulate PHY 121 exam conditions across all 12 sections of Riley &amp; Hobson Chapter 16. Choose your exam length below to generate a randomized test paper.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { size: 12 as const, title: 'Quick Diagnostic', meta: '12 questions · 15 minutes' },
              { size: 24 as const, title: 'Standard Midterm', meta: '24 questions · 30 minutes' },
              { size: 36 as const, title: 'Full Chapter Paper', meta: `${Math.min(36, QUIZ_QUESTIONS.length)} questions · 45 minutes` },
            ].map((opt) => (
              <button
                key={opt.size}
                type="button"
                onClick={() => setPresetSize(opt.size)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  presetSize === opt.size
                    ? 'border-sky-500 bg-sky-500/10'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-[#2A2F3A] dark:bg-[#14171C]'
                }`}
              >
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {opt.title}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {opt.meta}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
            >
              <Play className="h-4 w-4" />
              Start Timed Mock Exam
            </button>
          </div>
        </div>

        {attempts.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Past Attempts ({attempts.length})
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-[#2A2F3A] dark:text-slate-400">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium">Score</th>
                    <th className="py-2 pr-4 font-medium">Accuracy</th>
                    <th className="py-2 font-medium">Time Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-[#252A34]">
                  {attempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                        {new Date(a.timestamp).toLocaleDateString()} {new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                        {a.correctCount} / {a.questionCount}
                      </td>
                      <td className="py-2.5 pr-4 text-sky-600 dark:text-sky-400">
                        {Math.round((a.correctCount / a.questionCount) * 100)}%
                      </td>
                      <td className="py-2.5 text-slate-500 dark:text-slate-400">
                        {formatTime(a.durationSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  if (phase === 'running' && activeQ) {
    return (
      <div className="space-y-5">
        {/* Exam Top Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            Question <span className="font-bold text-slate-900 dark:text-white">{currentIdx + 1}</span> / {examQuestions.length} · Answered {answeredCount}/{examQuestions.length}
          </div>

          <div className="flex items-center gap-4">
            <div className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${secondsLeft < 120 ? 'text-rose-600 dark:text-rose-400' : 'text-sky-600 dark:text-sky-400'}`}>
              <Clock className="h-4 w-4" />
              {formatTime(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={submitExam}
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Submit Exam
            </button>
          </div>
        </div>

        {/* Question Card */}
        <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
              § {activeQ.topicId} · {activeQ.type}
            </span>
            <button
              type="button"
              onClick={() => setFlagged((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                flagged[activeQ.id]
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'border-slate-200 text-slate-600 dark:border-[#2A2F3A] dark:text-slate-400'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {flagged[activeQ.id] ? 'Flagged' : 'Flag'}
            </button>
          </div>

          <h2 className="mt-3 text-base font-semibold leading-relaxed text-slate-900 dark:text-white">
            {activeQ.prompt}
          </h2>

          <div className="mt-5 space-y-2.5">
            {activeQ.options.map((opt, idx) => {
              const selected = answers[activeQ.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    selected
                      ? 'border-sky-500 bg-sky-500/10 text-sky-800 dark:text-sky-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300 dark:hover:bg-[#232730]'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold opacity-70">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <InlineMixedMath text={opt} className="text-xs sm:text-sm" />
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-[#2A2F3A]">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentIdx === examQuestions.length - 1}
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              Next Question
            </button>
          </div>
        </article>

        {/* Navigator Grid */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <p className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Question Navigator
          </p>
          <div className="flex flex-wrap gap-1.5">
            {examQuestions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isDone = answers[q.id] !== undefined;
              const isFlag = flagged[q.id];
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? 'bg-sky-600 text-white'
                      : isFlag
                        ? 'border border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : isDone
                          ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Results phase
  return (
    <div className="space-y-6">
      {latestResult && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-[#2A2F3A]">
            <div>
              <p className="font-mono text-xs text-sky-600 dark:text-sky-400">MOCK EXAM COMPLETE</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Score: {latestResult.correctCount} / {latestResult.questionCount} ({Math.round((latestResult.correctCount / latestResult.questionCount) * 100)}%)
              </h1>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Time elapsed: {formatTime(latestResult.durationSeconds)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Mock Exam
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Object.entries(latestResult.topicBreakdown).map(([tId, stats]) => (
              <div key={tId} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">§ {tId}</p>
                <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {stats.correct} / {stats.total}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Answer Review */}
      <div className="space-y-3">
        {examQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const ok = picked === q.correctIndex;
          return (
            <article key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-sky-600 dark:text-sky-400">Q{idx + 1} · § {q.topicId}</span>
                <span className={`inline-flex items-center gap-1 font-semibold ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {ok ? 'Correct' : picked === undefined ? 'Unanswered' : 'Incorrect'}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
              <div className="mt-2 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <span className="font-semibold">Correct Answer:</span>
                  <InlineMixedMath text={q.options[q.correctIndex]} />
                </div>
                {!ok && picked !== undefined && (
                  <div className="flex flex-wrap items-center gap-1.5 text-rose-600 dark:text-rose-400">
                    <span className="font-semibold">Your Answer:</span>
                    <InlineMixedMath text={q.options[picked]} />
                  </div>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{q.explanation}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
