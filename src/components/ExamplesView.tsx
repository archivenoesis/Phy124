import React, { useMemo, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { WORKED_EXAMPLES } from '../data/examples';
import { TEXTBOOK_PROBLEMS } from '../data/problems';
import { WorkedExampleCard } from './WorkedExampleCard';
import { MathLadderRow } from './MathDisplay';

interface ExamplesViewProps {
  completedExamples: string[];
  initialTopicFilter?: string;
  onMarkExampleComplete: (id: string) => void;
}

export const ExamplesView: React.FC<ExamplesViewProps> = ({
  completedExamples,
  initialTopicFilter = 'All',
  onMarkExampleComplete,
}) => {
  const [sectionMode, setSectionMode] = useState<'worked' | 'problems'>('worked');
  const [topicFilter, setTopicFilter] = useState(initialTopicFilter);

  // Textbook problems toggles
  const [openProbHint, setOpenProbHint] = useState<Record<string, boolean>>({});
  const [openProbAns, setOpenProbAns] = useState<Record<string, boolean>>({});

  const topicIds = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(
          (sectionMode === 'worked' ? WORKED_EXAMPLES : TEXTBOOK_PROBLEMS).map(
            (e) => e.topicId
          )
        )
      ),
    ],
    [sectionMode]
  );

  const filteredExamples = useMemo(
    () =>
      topicFilter === 'All'
        ? WORKED_EXAMPLES
        : WORKED_EXAMPLES.filter((e) => e.topicId === topicFilter),
    [topicFilter]
  );

  const filteredProblems = useMemo(
    () =>
      topicFilter === 'All'
        ? TEXTBOOK_PROBLEMS
        : TEXTBOOK_PROBLEMS.filter((p) => p.topicId === topicFilter),
    [topicFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Worked Examples &amp; Textbook Problems
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Study each textbook example and ladder solution first, then launch a randomized version underneath to practice with fresh numbers.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <button
            type="button"
            onClick={() => {
              setSectionMode('worked');
              setTopicFilter('All');
            }}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              sectionMode === 'worked'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Worked Examples ({WORKED_EXAMPLES.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSectionMode('problems');
              setTopicFilter('All');
            }}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              sectionMode === 'problems'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            End-of-Chapter Problems ({TEXTBOOK_PROBLEMS.length})
          </button>
        </div>
      </div>

      {/* Topic Filter Strip */}
      <div className="flex flex-wrap gap-1.5">
        {topicIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTopicFilter(id)}
            className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
              topicFilter === id
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            {id === 'All' ? 'All Sections' : `§ ${id}`}
          </button>
        ))}
      </div>

      {sectionMode === 'worked' ? (
        <div className="space-y-5">
          {filteredExamples.map((ex, idx) => (
            <WorkedExampleCard
              key={ex.id}
              example={ex}
              isCompleted={completedExamples.includes(ex.id)}
              onMarkComplete={onMarkExampleComplete}
              defaultOpenSolution={idx < 3 || topicFilter !== 'All'}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProblems.map((prob) => (
            <article
              key={prob.number}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
            >
              <div className="font-mono text-xs font-medium text-sky-600 dark:text-sky-400">
                Problem {prob.number} · § {prob.topicId}
              </div>
              <h2 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                {prob.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {prob.statement}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenProbHint((prev) => ({
                      ...prev,
                      [prob.number]: !prev[prob.number],
                    }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {openProbHint[prob.number] ? 'Hide Hint' : 'Textbook Hint'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setOpenProbAns((prev) => ({
                      ...prev,
                      [prob.number]: !prev[prob.number],
                    }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                >
                  {openProbAns[prob.number] ? 'Hide Ladder Answer' : 'Show Ladder Answer'}
                </button>
              </div>

              {openProbHint[prob.number] && (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">Hint: </span>
                  {prob.hint}
                </div>
              )}

              {openProbAns[prob.number] && (
                <div className="mt-3 overflow-x-auto rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
                  <div className="space-y-1">
                    {prob.answerLadder.map((line, i) => (
                      <MathLadderRow
                        key={i}
                        line={line}
                        className="text-emerald-950 dark:text-emerald-200"
                      />
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
