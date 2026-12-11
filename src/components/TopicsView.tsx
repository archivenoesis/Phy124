import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  FlaskConical,
  HelpCircle,
} from 'lucide-react';
import { TOPICS } from '../data/topics';
import { WORKED_EXAMPLES } from '../data/examples';
import { TopicVisualizer } from './TopicVisualizer';
import { WorkedExampleCard } from './WorkedExampleCard';
import { BookReaderModal } from './BookReaderModal';
import { MathDisplay, MathLadderRow } from './MathDisplay';

interface TopicsViewProps {
  activeTopicId: string;
  readTopics: string[];
  completedExamples: string[];
  onSelectTopic: (id: string) => void;
  onToggleRead: (id: string) => void;
  onMarkExampleComplete: (id: string) => void;
  onStartTopicQuiz: (id: string) => void;
  onOpenExample: (topicId: string) => void;
}

export const TopicsView: React.FC<TopicsViewProps> = ({
  activeTopicId,
  readTopics,
  completedExamples,
  onSelectTopic,
  onToggleRead,
  onMarkExampleComplete,
  onStartTopicQuiz,
  onOpenExample,
}) => {
  const labRef = useRef<HTMLDivElement>(null);
  const mobilePickerRef = useRef<HTMLDivElement>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);

  const currentIndex = useMemo(
    () => Math.max(0, TOPICS.findIndex((t) => t.id === activeTopicId)),
    [activeTopicId]
  );
  const topic = TOPICS[currentIndex];
  const isRead = readTopics.includes(topic.id);
  const relatedExamples = WORKED_EXAMPLES.filter((ex) => ex.topicId === topic.id);

  useEffect(() => {
    if (!mobilePickerOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (mobilePickerRef.current && !mobilePickerRef.current.contains(event.target as Node)) {
        setMobilePickerOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobilePickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobilePickerOpen]);

  const scrollToSubsection = (subId: string) => {
    const el = document.getElementById(`sub-${subId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToLab = () => {
    labRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Topic Navigation: Custom Dropdown on Mobile, Sticky List on Desktop */}
      <aside className="rounded-xl border border-slate-200 bg-white p-3 dark:border-[#2A2F3A] dark:bg-[#1B1E24] lg:sticky lg:top-20 lg:col-span-3">
        <div className="flex items-center justify-between px-2 pb-2 pt-0.5 lg:px-2.5 lg:pt-1">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Chapter 16 Lessons
          </p>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 lg:hidden">
            {currentIndex + 1} of {TOPICS.length}
          </span>
        </div>

        {/* Mobile Custom Dropdown Picker */}
        <div ref={mobilePickerRef} className="relative lg:hidden">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={mobilePickerOpen}
            onClick={() => setMobilePickerOpen((open) => !open)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border border-sky-500/40 bg-sky-500/[0.08] px-3.5 py-2.5 text-left transition-colors hover:bg-sky-500/[0.12] dark:border-sky-400/35 dark:bg-sky-500/10"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-sky-700 dark:text-sky-300">
                <span className="font-semibold">{topic.number}</span>
                <span>·</span>
                <span className="truncate">{topic.category}</span>
                <span>·</span>
                <span className="shrink-0">{topic.bookPages}</span>
              </div>
              <div className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                {topic.shortTitle}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isRead && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              <ChevronDown
                className={`h-4 w-4 text-slate-600 transition-transform duration-150 dark:text-slate-300 ${
                  mobilePickerOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          {mobilePickerOpen && (
            <div
              role="listbox"
              aria-label="Choose Chapter 16 lesson"
              className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[62vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-[#2F3542] dark:bg-[#1B1E24]"
            >
              {TOPICS.map((t) => {
                const active = t.id === topic.id;
                const done = readTopics.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onSelectTopic(t.id);
                      setMobilePickerOpen(false);
                    }}
                    className={`flex min-h-[46px] w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#232730]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span className={active ? 'font-bold text-sky-700 dark:text-sky-300' : 'font-semibold'}>
                          {t.number}
                        </span>
                        <span>·</span>
                        <span className="truncate">{t.category}</span>
                        <span className="ml-auto shrink-0">{t.bookPages}</span>
                      </div>
                      <div className="truncate text-xs font-semibold">{t.shortTitle}</div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Vertical Navigation List */}
        <div className="hidden lg:flex lg:flex-col lg:gap-1">
          {TOPICS.map((t) => {
            const active = t.id === topic.id;
            const done = readTopics.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTopic(t.id)}
                className={`flex min-h-[42px] shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#232730] dark:hover:text-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {t.number} · {t.category}
                  </div>
                  <div className="truncate text-xs font-semibold">{t.shortTitle}</div>
                </div>
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 space-y-6 lg:col-span-9">
        {/* Prev / Next Pagination Bar */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onSelectTopic(TOPICS[currentIndex - 1].id)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous
          </button>

          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {currentIndex + 1} / {TOPICS.length}
          </span>

          <button
            type="button"
            disabled={currentIndex === TOPICS.length - 1}
            onClick={() => onSelectTopic(TOPICS[currentIndex + 1].id)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Lesson Header Card */}
        <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-start md:justify-between dark:border-[#2A2F3A]">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium text-sky-600 dark:text-sky-400">
                {topic.number} · {topic.category} · {topic.bookPages} · ~{topic.readMinutes} min read
              </p>
              <h1 className="text-balance mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {topic.title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {topic.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 md:w-52 md:flex-col md:shrink-0">
              <button
                type="button"
                onClick={scrollToLab}
                className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Interactive Lab
              </button>
              <button
                type="button"
                onClick={() => setBookOpen(true)}
                className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
              >
                <BookOpen className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                Open Book ({topic.bookPages})
              </button>
              <button
                type="button"
                onClick={() => onToggleRead(topic.id)}
                className={`inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                  isRead
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]'
                }`}
              >
                {isRead ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                {isRead ? 'Marked as Read' : 'Mark as Read'}
              </button>
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="border-b border-slate-200 py-5 dark:border-[#2A2F3A]">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Learning Objectives
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {topic.learningObjectives.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
                    {idx + 1}.
                  </span>
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* In This Topic Jump Links */}
          <div className="pt-5">
            <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              In This Lesson
            </h2>
            <div className="flex flex-wrap gap-2">
              {topic.subsections.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => scrollToSubsection(sub.id)}
                  className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-500/40 hover:text-sky-700 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-300 dark:hover:text-sky-300"
                >
                  {sub.code} {sub.title}
                </button>
              ))}
            </div>
          </div>
        </article>

        {/* Interactive Math Lab */}
        <div ref={labRef}>
          <TopicVisualizer type={topic.visualizer} title={topic.visualizerTitle} />
        </div>

        {/* Subsections Detailed Notes */}
        <div className="space-y-4">
          {topic.subsections.map((sub) => (
            <section
              key={sub.id}
              id={`sub-${sub.id}`}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
            >
              <div className="font-mono text-xs font-medium text-sky-600 dark:text-sky-400">
                {sub.code}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                {sub.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {sub.explanation}
              </p>

              <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {sub.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-sky-600 dark:bg-sky-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {/* Key Formulas Grid */}
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                {sub.formulas.map((f, i) => (
                  <div
                    key={i}
                    className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#2A2F3A] dark:bg-[#14171C]"
                  >
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {f.label}
                    </p>
                    <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                      <MathDisplay
                        expr={f.expression}
                        displayMode={true}
                        className="text-sm sm:text-[15px]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Ladder Proof inside Textbook Section */}
              {sub.derivationLadder && (
                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-[#2A2F3A] dark:bg-[#14171C]">
                  <p className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {sub.derivationLadder.title}
                  </p>
                  <div className="space-y-1">
                    {sub.derivationLadder.rungs.map((r, rIdx) => (
                      <MathLadderRow key={rIdx} line={r} />
                    ))}
                  </div>
                </div>
              )}

              {sub.pitfall && (
                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="font-semibold">Exam Watchout: </span>
                    {sub.pitfall}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Worked Examples Shown Right Under Each Lesson (Textbook First + Random Practice Sandbox) */}
        {relatedExamples.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Worked Examples in {topic.number} ({relatedExamples.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Study the Riley &amp; Hobson textbook example first, then click Try With Random Values to solve a randomized version.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenExample(topic.id)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-200 dark:hover:bg-[#232730]"
              >
                Open in Full Examples Bank
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {relatedExamples.map((ex) => (
                <WorkedExampleCard
                  key={ex.id}
                  example={ex}
                  isCompleted={completedExamples.includes(ex.id)}
                  onMarkComplete={onMarkExampleComplete}
                  defaultOpenSolution={true}
                />
              ))}
            </div>
          </section>
        )}

        {/* Lesson Footer Quiz CTA */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Ready to test yourself on Lesson {topic.number}?
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Review the original textbook pages ({topic.bookPages}) or jump to the practice quiz for {topic.shortTitle}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBookOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Open Book
              </button>
              <button
                type="button"
                onClick={() => onStartTopicQuiz(topic.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Take {topic.number} Quiz
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Strictly Lesson-Scoped Textbook Reader Modal */}
      <BookReaderModal
        open={bookOpen}
        lessonNumber={topic.number}
        lessonTitle={topic.title}
        pageStart={topic.pageStart}
        pageEnd={topic.pageEnd}
        onClose={() => setBookOpen(false)}
      />
    </div>
  );
};
