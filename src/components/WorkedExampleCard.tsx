import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Shuffle,
  X,
} from 'lucide-react';
import { WorkedExample } from '../types/study';
import { ExampleAnimation } from './ExampleAnimation';
import { InlineMixedMath, MathLadderRow } from './MathDisplay';

interface WorkedExampleCardProps {
  example: WorkedExample;
  isCompleted: boolean;
  onMarkComplete: (id: string) => void;
  defaultOpenSolution?: boolean;
}

export const WorkedExampleCard: React.FC<WorkedExampleCardProps> = ({
  example,
  isCompleted,
  onMarkComplete,
  defaultOpenSolution = true,
}) => {
  // Textbook example state (always shown first)
  const [showBookSolution, setShowBookSolution] = useState(defaultOpenSolution);

  // Random practice sandbox state (revealed below textbook example on demand)
  const [randomParams, setRandomParams] = useState<Record<string, number> | null>(null);
  const [showRandomHint, setShowRandomHint] = useState(false);
  const [showRandomSolution, setShowRandomSolution] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'try-again'>('idle');

  const bookInstance = example.buildInstance(example.defaultParams);
  const randomInstance = randomParams ? example.buildInstance(randomParams) : null;

  const generateRandomPractice = () => {
    setRandomParams(example.randomizeParams());
    setShowRandomHint(false);
    setShowRandomSolution(false);
    setUserInput('');
    setCheckState('idle');
  };

  const closeRandomPractice = () => {
    setRandomParams(null);
    setShowRandomHint(false);
    setShowRandomSolution(false);
    setUserInput('');
    setCheckState('idle');
  };

  const handleCheck = () => {
    if (!randomInstance || randomInstance.expectedNumeric === undefined) return;
    const val = parseFloat(userInput);
    if (Number.isNaN(val)) {
      setCheckState('try-again');
      return;
    }
    const tol = randomInstance.tolerance ?? 0.015;
    if (Math.abs(val - randomInstance.expectedNumeric) <= tol) {
      setCheckState('correct');
      onMarkComplete(example.id);
    } else {
      setCheckState('try-again');
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
      {/* Header Metadata & Random Practice Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-medium text-sky-600 dark:text-sky-400">
            § {example.topicId} · {example.sourceRef} · {example.difficulty}
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Practiced
            </span>
          )}
        </div>

        {!isCompleted && (
          <button
            type="button"
            onClick={() => onMarkComplete(example.id)}
            className="min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium text-sky-600 hover:bg-sky-500/10 dark:text-sky-400"
          >
            Mark as Practiced
          </button>
        )}
      </div>

      {/* Part 1: Original Textbook Example (Always Shown First) */}
      <div className="mt-2.5">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {example.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {bookInstance.problem}
        </p>

        {/* Animation for Textbook Example */}
        {example.animationType && (
          <ExampleAnimation
            type={example.animationType}
            params={example.defaultParams}
            exampleId={example.id}
          />
        )}

        {/* Textbook Ladder Solution Toggle + Ladder Steps */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowBookSolution((v) => !v)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
          >
            {showBookSolution ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {showBookSolution ? 'Hide Textbook Ladder Solution' : 'Show Textbook Ladder Solution'}
          </button>

          <button
            type="button"
            onClick={generateRandomPractice}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            {randomParams ? 'New Random Values' : 'Try With Random Values'}
          </button>
        </div>

        {showBookSolution && (
          <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-[#2A2F3A]">
            {bookInstance.ladderSteps.map((step, idx) => (
              <div key={idx} className="space-y-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Step {idx + 1}. {step.title}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.detail}
                </p>

                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#2A2F3A] dark:bg-[#14171C]">
                  <div className="space-y-1">
                    {step.ladderLines.map((rung, rIdx) => (
                      <MathLadderRow key={rIdx} line={rung} index={rIdx} showIndex />
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
              <span className="font-semibold">Textbook Answer: </span>
              <InlineMixedMath text={bookInstance.finalAnswer} className="text-sm font-medium" />
            </div>
          </div>
        )}
      </div>

      {/* Part 2: Randomized Practice Sandbox (Below Textbook Example) */}
      {randomParams && randomInstance && (
        <div className="mt-6 rounded-xl border border-sky-500/35 bg-sky-500/[0.04] p-4 sm:p-5 dark:bg-sky-500/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-500/20 pb-3">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Try It Yourself · Randomized Values
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Solve with new numbers below, then check your work or reveal the randomized ladder steps.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={generateRandomPractice}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Roll New Values
              </button>
              <button
                type="button"
                onClick={closeRandomPractice}
                aria-label="Close random practice"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed font-medium text-slate-900 dark:text-slate-100">
            {randomInstance.problem}
          </p>

          {example.animationType && (
            <ExampleAnimation
              type={example.animationType}
              params={randomParams}
              exampleId={example.id}
            />
          )}

          {randomInstance.expectedNumeric !== undefined && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {randomInstance.checkPrompt}
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <input
                  type="number"
                  step="any"
                  placeholder="Enter your answer..."
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm text-slate-900 sm:w-52 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleCheck}
                  className="min-h-[38px] rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                >
                  Check Answer
                </button>
                {checkState === 'correct' && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Correct ({randomInstance.unitOrFormat})
                  </span>
                )}
                {checkState === 'try-again' && (
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Not quite — try the hint or inspect the ladder steps
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowRandomHint((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {showRandomHint ? 'Hide Hint' : 'Show Hint'}
            </button>

            <button
              type="button"
              onClick={() => setShowRandomSolution((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200"
            >
              {showRandomSolution ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              {showRandomSolution ? 'Hide Random Ladder Solution' : 'Show Random Ladder Solution'}
            </button>
          </div>

          {showRandomHint && (
            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              <span className="font-semibold">Hint: </span>
              {randomInstance.hint}
            </div>
          )}

          {showRandomSolution && (
            <div className="mt-4 space-y-4 border-t border-sky-500/20 pt-4">
              {randomInstance.ladderSteps.map((step, idx) => (
                <div key={idx} className="space-y-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Step {idx + 1}. {step.title}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.detail}
                  </p>
                  <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#14171C]">
                    <div className="space-y-1">
                      {step.ladderLines.map((rung, rIdx) => (
                        <MathLadderRow key={rIdx} line={rung} index={rIdx} showIndex />
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
                <span className="font-semibold">Random Solution Answer: </span>
                <InlineMixedMath text={randomInstance.finalAnswer} className="text-sm font-medium" />
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
