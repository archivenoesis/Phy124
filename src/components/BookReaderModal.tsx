import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun, X, ZoomIn, ZoomOut } from 'lucide-react';

interface BookReaderModalProps {
  open: boolean;
  lessonNumber: string;
  lessonTitle: string;
  pageStart: number;
  pageEnd: number;
  onClose: () => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  open,
  lessonNumber,
  lessonTitle,
  pageStart,
  pageEnd,
  onClose,
}) => {
  const [activePage, setActivePage] = useState(pageStart);
  const [zoomPct, setZoomPct] = useState<100 | 125 | 155>(100);
  const [invertPaper, setInvertPaper] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const pages = useMemo(
    () =>
      Array.from(
        { length: Math.max(1, pageEnd - pageStart + 1) },
        (_, idx) => pageStart + idx
      ),
    [pageStart, pageEnd]
  );

  // Reset to first page of this lesson when opened or lesson changes
  useEffect(() => {
    if (open) {
      setActivePage(pageStart);
      setZoomPct(100);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
  }, [open, pageStart, pageEnd]);

  const scrollToPage = (targetPage: number) => {
    const clamped = Math.max(pageStart, Math.min(pageEnd, targetPage));
    setActivePage(clamped);
    const el = pageRefs.current[clamped];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track which page is currently most visible while scrolling
  useEffect(() => {
    if (!open || !scrollContainerRef.current) return;
    const container = scrollContainerRef.current;

    const handleScroll = () => {
      const containerTop = container.getBoundingClientRect().top;
      let closestPage = pageStart;
      let smallestDist = Infinity;

      for (const p of pages) {
        const el = pageRefs.current[p];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - containerTop - 24);
        if (dist < smallestDist) {
          smallestDist = dist;
          closestPage = p;
        }
      }
      setActivePage(closestPage);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [open, pages, pageStart]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        scrollToPage(activePage + 1);
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        scrollToPage(activePage - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, activePage, pageStart, pageEnd, onClose]);

  if (!open) return null;

  const clampedPage = Math.max(pageStart, Math.min(pageEnd, activePage));
  const pageIdx = clampedPage - pageStart + 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Textbook pages for ${lessonNumber} ${lessonTitle}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        {/* Reader Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-2.5 sm:px-5 sm:py-3 dark:border-[#2A2F3A]">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-medium text-sky-600 dark:text-sky-400">
              Riley &amp; Hobson · Lesson {lessonNumber} (pp. {pageStart}–{pageEnd} only)
            </p>
            <h2 className="truncate font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              {lessonTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setInvertPaper((v) => !v)}
              title="Toggle inverted dark paper for comfortable night reading"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200 dark:hover:bg-[#2A2F3A]"
            >
              {invertPaper ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{invertPaper ? 'White Paper' : 'Dark Paper'}</span>
            </button>

            <button
              type="button"
              onClick={() => setZoomPct((z) => (z === 155 ? 125 : 100))}
              disabled={zoomPct === 100}
              aria-label="Zoom out"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {zoomPct}%
            </span>
            <button
              type="button"
              onClick={() => setZoomPct((z) => (z === 100 ? 125 : 155))}
              disabled={zoomPct === 155}
              aria-label="Zoom in"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close textbook viewer"
              className="ml-1 inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-300 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Strictly Lesson-Scoped Quick Jump Page Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 py-2 sm:px-5 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Jump:
          </span>
          {pages.map((p) => {
            const active = p === clampedPage;
            return (
              <button
                key={p}
                type="button"
                onClick={() => scrollToPage(p)}
                className={`min-h-[30px] shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                p.{p}
              </button>
            );
          })}
        </div>

        {/* Continuous Vertical Per-Page Scrollable Viewport */}
        <div
          ref={scrollContainerRef}
          className="flex-1 snap-y snap-proximity overflow-auto bg-slate-200/85 p-2.5 sm:p-5 dark:bg-[#0E1014]"
        >
          <div className="mx-auto space-y-5 sm:space-y-6">
            {pages.map((p, idx) => (
              <div
                key={p}
                ref={(el) => {
                  pageRefs.current[p] = el;
                }}
                className="mx-auto snap-start scroll-mt-3"
                style={{
                  width: zoomPct === 100 ? '100%' : `${zoomPct}%`,
                  maxWidth: zoomPct === 100 ? '820px' : 'none',
                }}
              >
                <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Riley &amp; Hobson · Lesson {lessonNumber}</span>
                  <span>
                    Page {p} ({idx + 1} / {pages.length})
                  </span>
                </div>
                <img
                  src={`./book/p${p}.png`}
                  alt={`Riley & Hobson Chapter 16, Lesson ${lessonNumber}, page ${p}`}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`w-full rounded-lg border border-slate-300 bg-white shadow-md dark:border-[#2A2F3A] ${
                    invertPaper ? 'invert-[0.92] hue-rotate-180' : ''
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Prev / Next Bar */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-2.5 sm:px-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <button
            type="button"
            disabled={clampedPage <= pageStart}
            onClick={() => scrollToPage(clampedPage - 1)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev Page
          </button>

          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            Scroll or jump · p. {clampedPage} ({pageIdx} of {pages.length})
          </span>

          <button
            type="button"
            disabled={clampedPage >= pageEnd}
            onClick={() => scrollToPage(clampedPage + 1)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 hover:bg-sky-500"
          >
            Next Page
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
