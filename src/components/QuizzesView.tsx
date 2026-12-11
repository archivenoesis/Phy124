import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { InlineMixedMath, MathDisplay } from './MathDisplay';

interface QuizzesViewProps {
  initialTopicId?: string;
  quizAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  onAnswerQuestion: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onResetTopicQuiz: (questionIds: string[]) => void;
}

export const QuizzesView: React.FC<QuizzesViewProps> = ({
  initialTopicId = 'All',
  quizAnswers,
  onAnswerQuestion,
  onResetTopicQuiz,
}) => {
  const [selectedTopic, setSelectedTopic] = useState(initialTopicId);

  const questions = useMemo(
    () =>
      selectedTopic === 'All'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.topicId === selectedTopic),
    [selectedTopic]
  );

  const answeredInView = questions.filter((q) => quizAnswers[q.id] !== undefined);
  const correctInView = answeredInView.filter((q) => quizAnswers[q.id]?.isCorrect);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Topic Practice Quizzes
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Immediate feedback with formula citations across all 12 sections of Riley &amp; Hobson Chapter 16.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            Score: <span className="font-bold text-sky-600 dark:text-sky-400">{correctInView.length}</span> / {answeredInView.length} answered ({questions.length} total)
          </div>
          {answeredInView.length > 0 && (
            <button
              type="button"
              onClick={() => onResetTopicQuiz(questions.map((q) => q.id))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-200 dark:hover:bg-[#232730]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset View
            </button>
          )}
        </div>
      </div>

      {/* Topic Selector */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedTopic('All')}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            selectedTopic === 'All'
              ? 'bg-sky-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300'
          }`}
        >
          All Topics ({QUIZ_QUESTIONS.length})
        </button>
        {TOPICS.map((t) => {
          const count = QUIZ_QUESTIONS.filter((q) => q.topicId === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTopic(t.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                selectedTopic === t.id
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              {t.number} ({count})
            </button>
          );
        })}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const answer = quizAnswers[q.id];
          const isAnswered = answer !== undefined;

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-sky-600 dark:text-sky-400">
                  Question {qIdx + 1} · § {q.topicId} · {q.type}
                </span>
                {isAnswered && (
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      answer.isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {answer.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" />
                        Incorrect
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="mt-2 text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                {q.prompt}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = answer?.selectedIndex === optIdx;
                  const isCorrectOpt = optIdx === q.correctIndex;

                  let styleClass =
                    'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-500/40 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300 dark:hover:bg-[#232730]';

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      styleClass =
                        'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                    } else if (chosen) {
                      styleClass =
                        'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                    } else {
                      styleClass =
                        'border-slate-200 bg-slate-50/50 text-slate-400 dark:border-[#252A34] dark:bg-[#14171C]/50 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => onAnswerQuestion(q.id, optIdx, optIdx === q.correctIndex)}
                      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-default ${styleClass}`}
                    >
                      <span className="font-mono text-[11px] opacity-70">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <InlineMixedMath text={opt} className="text-xs sm:text-sm" />
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
                  {q.explanation}
                  {q.formulaUsed && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sky-700 dark:text-sky-300">
                      <span className="text-[11px] font-semibold">Formula:</span>
                      <MathDisplay expr={q.formulaUsed} displayMode={false} className="text-xs sm:text-sm" />
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
