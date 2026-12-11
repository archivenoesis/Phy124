import React, { useMemo } from 'react';
import katex from 'katex';
import { mathToLatex, splitLadderLine } from '../utils/mathToLatex';

interface MathDisplayProps {
  /** Pass raw expression (auto-converted via mathToLatex) OR pass `latex` directly */
  expr?: string;
  latex?: string;
  displayMode?: boolean;
  className?: string;
}

export const MathDisplay: React.FC<MathDisplayProps> = ({
  expr,
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = useMemo(() => {
    const tex = latex ?? (expr ? mathToLatex(expr) : '');
    if (!tex) return '';
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [expr, latex, displayMode]);

  if (!html) {
    return <span className={className}>{expr ?? latex}</span>;
  }

  return (
    <span
      className={`${displayMode ? 'katex-wrap' : 'katex-inline'} inline-block max-w-full align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathLadderRowProps {
  line: string;
  index?: number;
  showIndex?: boolean;
  className?: string;
}

export const MathLadderRow: React.FC<MathLadderRowProps> = ({
  line,
  index,
  showIndex = false,
  className = '',
}) => {
  const parsed = useMemo(() => splitLadderLine(line), [line]);

  if (parsed.isPureText) {
    return (
      <div
        className={`flex items-start gap-2.5 py-0.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 ${className}`}
      >
        {showIndex && index !== undefined && (
          <span className="mt-0.5 select-none font-mono text-[10px] text-slate-400 dark:text-slate-500">
            {index + 1}.
          </span>
        )}
        <span>{line.trim()}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 py-1 text-slate-900 dark:text-sky-200 ${className}`}
    >
      {showIndex && index !== undefined && (
        <span className="select-none font-mono text-[10px] text-slate-400 dark:text-slate-500">
          {index + 1}.
        </span>
      )}
      {parsed.prefix && (
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {parsed.prefix}:
        </span>
      )}
      {parsed.mathLatex && (
        <MathDisplay
          latex={parsed.mathLatex}
          displayMode={true}
          className="text-sm sm:text-[15px]"
        />
      )}
      {parsed.annotation && (
        <span className="text-[11px] italic text-slate-500 dark:text-slate-400">
          ({parsed.annotation})
        </span>
      )}
    </div>
  );
};

interface InlineMixedMathProps {
  text: string;
  className?: string;
}

/**
 * Renders option strings, short formula summaries, or final answer lines:
 * - Splits leading `Label: math` prefixes cleanly
 * - Keeps prose sentences in clean sans font
 * - Typesets mathematical expressions (fractions, integrals, sums, roots, symbols) with KaTeX
 */
export const InlineMixedMath: React.FC<InlineMixedMathProps> = ({ text, className = '' }) => {
  const trimmed = text.trim();

  // Check for explicit prefix label like "Maxwell–Boltzmann: N! ∏ ..." or "Bayes' Theorem: Pr..."
  const colonPrefixMatch = trimmed.match(/^([A-Za-z0-9\s'’\-–]+):\s+(.+)$/);
  if (
    colonPrefixMatch &&
    !colonPrefixMatch[1].includes('=') &&
    !colonPrefixMatch[1].includes('/') &&
    colonPrefixMatch[1].length <= 30
  ) {
    const label = colonPrefixMatch[1];
    const rest = colonPrefixMatch[2];
    const hasMathInRest =
      /[=∫∑∏∪∩≤≥≈∼⇒∈⊆∅√×·^_¯‾μσλθπφΦχρΓδνε⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ₀₁₂₃₄₅₆₇₈₉ᵢⱼₖ]|\/|!/.test(rest);
    if (hasMathInRest) {
      return (
        <span className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${className}`}>
          <span className="font-semibold">{label}:</span>
          <MathDisplay expr={rest} displayMode={false} />
        </span>
      );
    }
  }

  // Check for "Proportional to 1/√n" or "Standard deviations σ_k" or "Variances V[X_k] = σ_k²"
  const leadProseMatch = trimmed.match(/^(Proportional to|Means|Variances|Standard deviations|Correlation coefficients)\s+(.+)$/);
  if (leadProseMatch) {
    return (
      <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${className}`}>
        <span>{leadProseMatch[1]}</span>
        <MathDisplay expr={leadProseMatch[2]} displayMode={false} />
      </span>
    );
  }

  // Check for trailing unit word like "√(8.25 / 36) ≈ 0.48 pence" or "f(x) ≤ 1 everywhere"
  const trailWordMatch = trimmed.match(/^(.+?)\s+(pence|everywhere|min|ms|cm)$/i);
  if (trailWordMatch && /[=∫∑∏∪∩≤≥≈∼⇒∈⊆∅√×·^_¯‾μσλθπφΦχρΓδνε]|\/\S/.test(trailWordMatch[1])) {
    return (
      <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${className}`}>
        <MathDisplay expr={trailWordMatch[1]} displayMode={false} />
        <span>{trailWordMatch[2]}</span>
      </span>
    );
  }

  const withoutKnownMathFuncs = trimmed.replace(/\b(arctan|arcsin|exp|sin|cos|tan|sec|ln)\b/gi, '');
  const hasMultipleEnglishWords = /\b[A-Za-z]{3,}\s+[A-Za-z]{3,}\b/.test(withoutKnownMathFuncs);
  const hasMathSignal =
    /[=∫∑∏∪∩≤≥≈∼⇒∈⊆∅√×·^_¯‾μσλθπφΦχρΓδνε⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣ₀₁₂₃₄₅₆₇₈₉ᵢⱼₖ]/.test(trimmed) ||
    /[0-9A-Za-z)!]\s*\/\s*[0-9A-Za-z(√λ]/.test(trimmed) ||
    /^[0-9!+\-*/^()\s]+$/.test(trimmed);

  if (!hasMultipleEnglishWords && hasMathSignal) {
    return <MathDisplay expr={trimmed} displayMode={false} className={className} />;
  }

  return <span className={className}>{text}</span>;
};
