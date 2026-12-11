import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { MathDisplay } from './MathDisplay';

export const GlossaryView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(GLOSSARY_ENTRIES.map((g) => g.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      const catOk = category === 'All' || entry.category === category;
      const textOk =
        !q ||
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        (entry.symbol && entry.symbol.toLowerCase().includes(q));
      return catOk && textOk;
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Probability Glossary &amp; Notation
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Definitions, symbols, and canonical equations from Riley &amp; Hobson Chapter 16.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search term or symbol..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-400">
          No matching terms found for "{query}".
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-sky-600 dark:text-sky-400">
                    § {item.topicId} · {item.category}
                  </span>
                  {item.symbol && (
                    <span className="text-slate-600 dark:text-slate-300">
                      <MathDisplay expr={item.symbol} displayMode={false} className="text-xs" />
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {item.term}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.definition}
                </p>
              </div>

              {item.formula && (
                <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-sky-300">
                  <MathDisplay expr={item.formula} displayMode={true} className="text-sm" />
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
