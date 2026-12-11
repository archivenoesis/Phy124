// Utility to convert mathematical notation strings into crisp KaTeX LaTeX
// so fractions stack vertically (\frac{a}{b}), integrals & summations display limits cleanly,
// and standard mathematical serif typography replaces plain ASCII/monospace text.

const SUP_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  'ᵃ': 'a',
  'ᶜ': 'c',
  'ᵈ': 'd',
  'ᵉ': 'e',
  'ᶠ': 'f',
  'ᵍ': 'g',
  'ʰ': 'h',
  'ⁱ': 'i',
  'ʲ': 'j',
  'ᵏ': 'k',
  'ˡ': 'l',
  'ᵐ': 'm',
  'ⁿ': 'n',
  'ᵒ': 'o',
  'ᵖ': 'p',
  'ʳ': 'r',
  'ˢ': 's',
  'ᵗ': 't',
  'ᵘ': 'u',
  'ᵛ': 'v',
  'ʷ': 'w',
  'ˣ': 'x',
  'ʸ': 'y',
  'ᶻ': 'z',
  '⁺': '+',
  '⁻': '-',
  '⁽': '(',
  '⁾': ')',
  'ᵀ': 'T',
};

const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  'ₐ': 'a',
  'ₑ': 'e',
  'ᵢ': 'i',
  'ⱼ': 'j',
  'ₖ': 'k',
  'ₗ': 'l',
  'ₘ': 'm',
  'ₙ': 'n',
  'ₒ': 'o',
  'ₚ': 'p',
  'ᵣ': 'r',
  'ₛ': 's',
  'ₜ': 't',
  'ᵤ': 'u',
  'ᵥ': 'v',
  'ₓ': 'x',
  '₋': '-',
  '₌': '=',
};

function replaceUnicodeScripts(input: string): string {
  // Handle unicode overbars on single capital letters first (Ā -> \bar{A}, etc.)
  let s = input
    .replace(/([A-Z])\u0304/g, '\\bar{$1}')
    .replace(/Ā/g, '\\bar{A}')
    .replace(/B̄/g, '\\bar{B}')
    .replace(/C̄/g, '\\bar{C}')
    .replace(/D̄/g, '\\bar{D}')
    .replace(/X̄/g, '\\bar{X}')
    .replace(/Ȳ/g, '\\bar{Y}')
    .replace(/Ū/g, '\\bar{U}')
    .replace(/V̄/g, '\\bar{V}');

  // Replace unicode fractions
  s = s.replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)');

  // Handle infinity limits before splitting subscripts/superscripts
  s = s
    .replace(/₋∞/g, '_{-\\infty}')
    .replace(/\^∞/g, '^{\\infty}')
    .replace(/_-∞/g, '_{-\\infty}');

  const supChars = Object.keys(SUP_MAP).join('');
  const subChars = Object.keys(SUB_MAP).join('');

  // Special common pattern: ⁿCₖ or ⁿPₖ -> ^{n}C_{k}
  s = s.replace(
    new RegExp(`([${supChars}]+)([CP])([${subChars}]+)`, 'g'),
    (_, sup, op, sub) => {
      const supTxt = [...sup].map((c) => SUP_MAP[c] ?? c).join('');
      const subTxt = [...sub].map((c) => SUB_MAP[c] ?? c).join('');
      return `^{${supTxt}}${op}_{${subTxt}}`;
    }
  );

  // Unicode superscript run -> ^{...}
  s = s.replace(new RegExp(`[${supChars}]+`, 'g'), (match) => {
    const txt = [...match].map((c) => SUP_MAP[c] ?? c).join('');
    return `^{${txt}}`;
  });

  // Unicode subscript run -> _{...}
  s = s.replace(new RegExp(`[${subChars}]+`, 'g'), (match) => {
    const txt = [...match].map((c) => SUB_MAP[c] ?? c).join('');
    return `_{${txt}}`;
  });

  // Normalize balanced `^(...)` -> `^{...}` (e.g. e^(−2r/a₀), (365/342)^(342.5))
  let safety = 0;
  while (s.includes('^(') && safety < 30) {
    safety++;
    const idx = s.indexOf('^(');
    let depth = 0;
    let end = -1;
    for (let i = idx + 1; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end === -1) break;
    const inner = s.slice(idx + 2, end);
    s = s.slice(0, idx) + `^{${inner}}` + s.slice(end + 1);
  }

  // Format named subscripts before general ASCII subscript bracing
  s = s
    .replace(/_(mode|eff|disc|cont|max|min|cross|train|bike|same|total|even)\b/g, '_{\\mathrm{$1}}')
    .replace(/_([A-Z]{2,})\b/g, '_{\\mathrm{$1}}');

  // Ensure multi-character ASCII exponents/subscripts like `^23`, `^k`, `_11`, `_13` have curly braces
  s = s.replace(/\^([A-Za-z0-9]+)/g, '^{$1}');
  s = s.replace(/_([A-Za-z0-9]+)/g, '_{$1}');

  return s;
}

function replaceOverlineBars(input: string): string {
  // Handle ‾(...) or ‾[...] patterns for De Morgan complements
  let s = input;
  let safety = 0;
  while (s.includes('‾') && safety < 20) {
    safety++;
    const idx = s.indexOf('‾');
    const next = s[idx + 1];
    if (next === '(' || next === '[') {
      const close = next === '(' ? ')' : ']';
      let depth = 0;
      let endIdx = -1;
      for (let i = idx + 1; i < s.length; i++) {
        if (s[i] === next) depth++;
        else if (s[i] === close) {
          depth--;
          if (depth === 0) {
            endIdx = i;
            break;
          }
        }
      }
      if (endIdx !== -1) {
        const inner = s.slice(idx + 2, endIdx);
        s = s.slice(0, idx) + `\\overline{${inner}}` + s.slice(endIdx + 1);
        continue;
      }
    }
    s = s.slice(0, idx) + '\\overline' + s.slice(idx + 1);
  }
  return s;
}

// Protect paired absolute-value pipes like `|dx/dy|`, `|dθ/dy|`, `|X − μ|`, `|x|`
// using temporary `⟪...⟫` delimiters so `convertSlashesToFrac` keeps them grouped cleanly,
// without interfering with conditional probability `Pr(A | B)` or `f(x | y)`.
function protectAbsPipes(input: string): string {
  return input.replace(
    /\|([^\s|()[\]=][^|()[\]=]*[^\s|()[\]=]|[^\s|()[\]=])\|/g,
    '⟪$1⟫'
  );
}

// Recursively convert `A / B` into `\frac{A}{B}` respecting brackets and additive/relational boundaries
function convertSlashesToFrac(expr: string): string {
  const s = expr;

  function isOpening(ch: string) {
    return ch === '(' || ch === '[' || ch === '{' || ch === '⟪';
  }
  function matchingClose(ch: string) {
    if (ch === '(') return ')';
    if (ch === '[') return ']';
    if (ch === '⟪') return '⟫';
    return '}';
  }

  function processSegment(seg: string): string {
    let rebuilt = '';
    let i = 0;
    while (i < seg.length) {
      if (
        seg.startsWith('\\frac{', i) ||
        seg.startsWith('\\sqrt{', i) ||
        seg.startsWith('\\overline{', i) ||
        seg.startsWith('\\bar{', i) ||
        seg.startsWith('\\text{', i)
      ) {
        const braceStart = seg.indexOf('{', i);
        let depth = 0;
        let end = braceStart;
        for (; end < seg.length; end++) {
          if (seg[end] === '{') depth++;
          else if (seg[end] === '}') {
            depth--;
            if (depth === 0) break;
          }
        }
        rebuilt += seg.slice(i, braceStart + 1) + processSegment(seg.slice(braceStart + 1, end)) + '}';
        i = end + 1;
        continue;
      }
      if (isOpening(seg[i])) {
        const open = seg[i];
        const close = matchingClose(open);
        let depth = 0;
        let end = i;
        for (; end < seg.length; end++) {
          if (seg[end] === open) depth++;
          else if (seg[end] === close) {
            depth--;
            if (depth === 0) break;
          }
        }
        if (end < seg.length && seg[end] === close) {
          const inner = processSegment(seg.slice(i + 1, end));
          rebuilt += open + inner + close;
          i = end + 1;
          continue;
        }
      }
      rebuilt += seg[i];
      i++;
    }

    return splitTopLevelSlashes(rebuilt);
  }

  function splitTopLevelSlashes(str: string): string {
    let current = str;
    let guard = 0;
    while (guard < 30) {
      guard++;
      let slashIdx = -1;
      let pd = 0,
        bd = 0,
        cd = 0,
        ad = 0;
      for (let i = 0; i < current.length; i++) {
        const ch = current[i];
        if (ch === '(') pd++;
        else if (ch === ')' && pd > 0) pd--;
        else if (ch === '[') bd++;
        else if (ch === ']' && bd > 0) bd--;
        else if (ch === '{') cd++;
        else if (ch === '}' && cd > 0) cd--;
        else if (ch === '⟪') ad++;
        else if (ch === '⟫' && ad > 0) ad--;
        else if (ch === '/' && pd === 0 && bd === 0 && cd === 0 && ad === 0) {
          slashIdx = i;
          break;
        }
      }
      if (slashIdx === -1) break;

      // Scan LEFT from slashIdx at depth 0 to find start of numerator factor
      let left = slashIdx - 1;
      pd = 0;
      bd = 0;
      cd = 0;
      ad = 0;
      while (left >= 0 && current[left] === ' ') left--;

      const numEnd = left + 1;
      const isStopLeft = (idx: number): boolean => {
        const c = current[idx];
        return '=<>≤≥≈∼⇒,;+−×·-'.includes(c);
      };

      let numStart = 0;
      for (let i = left; i >= 0; i--) {
        const ch = current[i];
        if (ch === ')') pd++;
        else if (ch === '(') {
          if (pd > 0) pd--;
          else {
            numStart = i + 1;
            break;
          }
        } else if (ch === ']') bd++;
        else if (ch === '[') {
          if (bd > 0) bd--;
          else {
            numStart = i + 1;
            break;
          }
        } else if (ch === '}') cd++;
        else if (ch === '{') {
          if (cd > 0) cd--;
          else {
            numStart = i + 1;
            break;
          }
        } else if (ch === '⟫') ad++;
        else if (ch === '⟪') {
          if (ad > 0) ad--;
          else {
            numStart = i + 1;
            break;
          }
        } else if (pd === 0 && bd === 0 && cd === 0 && ad === 0) {
          if (isStopLeft(i)) {
            numStart = i + 1;
            break;
          }
          if (ch === ' ' && i >= 1 && current[i - 1] === ' ') {
            numStart = i + 1;
            break;
          }
        }
      }

      let rawNum = current.slice(numStart, numEnd).trim();
      const prepMatch = rawNum.match(
        /^(.*?\b(?:and|or|for|with|from|to|at|if|then|so|in|of|gives|where|is|are|by|as)\s+)(.+)$/i
      );
      if (prepMatch) {
        numStart += prepMatch[1].length;
        rawNum = prepMatch[2].trim();
      }

      // Scan RIGHT from slashIdx at depth 0 to find end of denominator factor
      let right = slashIdx + 1;
      while (right < current.length && current[right] === ' ') right++;
      pd = 0;
      bd = 0;
      cd = 0;
      ad = 0;
      let denEnd = current.length;
      for (let i = right; i < current.length; i++) {
        const ch = current[i];
        if (ch === '(') pd++;
        else if (ch === ')') {
          if (pd > 0) pd--;
          else {
            denEnd = i;
            break;
          }
        } else if (ch === '[') bd++;
        else if (ch === ']') {
          if (bd > 0) bd--;
          else {
            denEnd = i;
            break;
          }
        } else if (ch === '{') cd++;
        else if (ch === '}') {
          if (cd > 0) cd--;
          else {
            denEnd = i;
            break;
          }
        } else if (ch === '⟪') ad++;
        else if (ch === '⟫') {
          if (ad > 0) ad--;
          else {
            denEnd = i;
            break;
          }
        } else if (pd === 0 && bd === 0 && cd === 0 && ad === 0) {
          if ('=<>≤≥≈∼⇒,;+−×·/'.includes(ch) || (ch === '-' && i > right)) {
            denEnd = i;
            break;
          }
          if (ch === ' ') {
            // Keep scanning past single spaces if a big summation/product operator owns the summand,
            // e.g. `Σ_{i} Pr(A_{i}) Pr(B | A_{i})`
            const soFar = current.slice(right, i).trim();
            const isOwnedBySum = /^[Σ∑∏∫]/.test(soFar) && !current.slice(i).startsWith(' \\quad') && !current.slice(i).startsWith('  ');
            if (!isOwnedBySum) {
              denEnd = i;
              break;
            }
          }
        }
      }

      const rawDen = current.slice(right, denEnd).trim();
      if (!rawNum || !rawDen) break;

      const stripOuterParens = (t: string): string => {
        if (
          (t.startsWith('(') && t.endsWith(')')) ||
          (t.startsWith('[') && t.endsWith(']'))
        ) {
          const open = t[0];
          const close = open === '(' ? ')' : ']';
          let d = 0;
          let wrapsWhole = true;
          for (let k = 0; k < t.length; k++) {
            if (t[k] === open) d++;
            else if (t[k] === close) d--;
            if (d === 0 && k < t.length - 1) {
              wrapsWhole = false;
              break;
            }
          }
          if (wrapsWhole) return t.slice(1, -1).trim();
        }
        return t;
      };

      const cleanNum = stripOuterParens(rawNum);
      const cleanDen = stripOuterParens(rawDen);

      const replacement = `\\frac{${cleanNum}}{${cleanDen}}`;
      current = current.slice(0, numStart) + replacement + current.slice(denEnd);
    }

    return current;
  }

  return processSegment(s);
}

// Wrap common English prose words inside math lines in `\text{...}` without touching LaTeX commands
function wrapProseWords(tex: string): string {
  // Common prose tokens appearing in textbook math strings
  const phrasePatterns: [RegExp, string][] = [
    [/\bTotal outcomes \(with replacement\)/g, '\\text{Total outcomes (with replacement)}'],
    [/\bAll-distinct \(without replacement\)/g, '\\text{All-distinct (without replacement)}'],
    [/\bTotal distinct deals\b/g, '\\text{Total distinct deals}'],
    [/\bTotal selections of 3 rods\b/g, '\\text{Total selections of 3 rods}'],
    [/\bTotal regions\b/g, '\\text{Total regions}'],
    [/\br-fold regions\b/g, 'r\\text{-fold regions}'],
    [/\bDeal 4 aces \(1 each\)/g, '\\text{Deal 4 aces (1 each)}'],
    [/\bZeros occur at\b/g, '\\text{Zeros occur at}'],
    [/\bContinuity correction\b/g, '\\text{Continuity correction}'],
    [/\bTotal\b(?=\s*=)/g, '\\text{Total}'],
    [/\bCombined\b(?=\s*=)/g, '\\text{Combined}'],
    [/\bSince\b/g, '\\text{Since}'],
    [/\bat\s+(?=\()/g, '\\text{at }'],
    [/\s+(for|with|or|and)\s+/g, ' \\text{$1} '],
  ];

  let s = tex;
  for (const [pat, rep] of phrasePatterns) {
    s = s.replace(pat, rep);
  }

  // Clean common English phrases inside \Pr(...) such as \Pr(2 aces), \Pr(6 same), \Pr(1 ace each), \Pr(all distinct)
  s = s.replace(/\\Pr\(([^()]+)\)/g, (_, inner: string) => {
    const cleaned = inner.replace(
      /\b(all distinct|ace each|same|aces|cross|odd|even|head|heads|tail|tails|red|white|blue|green|hit|miss)\b/g,
      '\\text{$1}'
    );
    return `\\Pr(${cleaned})`;
  });

  return s;
}

export function mathToLatex(raw: string): string {
  let s = raw.trim();
  if (!s) return '';

  // Remove triple/multiple spacing runs into clean \quad gaps
  s = s.replace(/\s{3,}/g, ' \\quad ');

  // Normalize unicode scripts, balanced ^(...), and overbars
  s = replaceUnicodeScripts(s);
  s = replaceOverlineBars(s);

  // Clean binomial / permutation notation:
  // `^{4}C_{2}`, `^{52}C_{13}`, `48C11`, `365P_{23}`, etc.
  s = s.replace(
    /\^\{([^{}]+)\}([CP])_\{([^{}]+)\}/g,
    '{}^{$1}\\mathrm{$2}_{$3}'
  );
  s = s.replace(
    /\b(\d+|N|M|Np|Nq|n|g|k)C(\d+|n|k|x|r)\b/g,
    '{}^{$1}\\mathrm{C}_{$2}'
  );
  s = s.replace(
    /\b(\d+|N|n)P(\d+|k|r)\b/g,
    '{}^{$1}\\mathrm{P}_{$2}'
  );

  // Clean square roots: √( ... ) or √123 or √X
  s = s.replace(/√\(([^)]+)\)/g, '\\sqrt{$1}');
  s = s.replace(/√([0-9.]+|[A-Za-z](?:_\{?[0-9A-Za-z]+\}?)?)/g, '\\sqrt{$1}');
  s = s.replace(/√/g, '\\sqrt{}');

  // Protect trig & named functions before `/` conversion
  s = s
    .replace(/\barctan\b/g, '\\arctan')
    .replace(/\btan\^\{-1\}/g, '\\tan^{-1}')
    .replace(/\bsin\^\{-1\}/g, '\\sin^{-1}')
    .replace(/\bsin\b/g, '\\sin')
    .replace(/\bcos\b/g, '\\cos')
    .replace(/\btan\b/g, '\\tan')
    .replace(/\bsec\b/g, '\\sec')
    .replace(/\bln\b/g, '\\ln')
    .replace(/\bexp\b/g, '\\exp')
    .replace(/\bPr\(/g, '\\Pr(')
    .replace(/\bCov\[/g, '\\operatorname{Cov}[')
    .replace(/\bCorr\[/g, '\\operatorname{Corr}[');

  // Protect paired absolute values |...| before slash splitting
  s = protectAbsPipes(s);

  // Convert `/` to stacked `\frac{...}{...}`
  s = convertSlashesToFrac(s);

  // Restore `⟪...⟫` into proper resizable `\left| ... \right|` (or `|x|` for single tokens)
  s = s.replace(/⟪([^⟪⟫]+)⟫/g, (_, inner: string) => {
    if (/^[A-Za-z0-9]$/.test(inner.trim())) return `|${inner.trim()}|`;
    return `\\left|${inner}\\right|`;
  });

  // Integrals, Summations, Products
  s = s
    .replace(/∫/g, '\\int ')
    .replace(/∑/g, '\\sum ')
    .replace(/Σ/g, '\\sum ')
    .replace(/∏/g, '\\prod ')
    .replace(/Π(?=\s*[ᵢi]|_\{?i)/g, '\\prod ')
    .replace(/Π/g, '\\Pi ');

  // Convert Greek letters & math operators
  s = s
    .replace(/∞/g, '\\infty ')
    .replace(/∅/g, '\\emptyset ')
    .replace(/∪/g, ' \\cup ')
    .replace(/∩/g, ' \\cap ')
    .replace(/⋃/g, ' \\bigcup ')
    .replace(/⋂/g, ' \\bigcap ')
    .replace(/⊆/g, ' \\subseteq ')
    .replace(/∈/g, ' \\in ')
    .replace(/∉/g, ' \\notin ')
    .replace(/≤/g, ' \\le ')
    .replace(/≥/g, ' \\ge ')
    .replace(/≠/g, ' \\neq ')
    .replace(/≈/g, ' \\approx ')
    .replace(/∼/g, ' \\sim ')
    .replace(/≡/g, ' \\equiv ')
    .replace(/⇒/g, ' \\Rightarrow ')
    .replace(/→/g, ' \\to ')
    .replace(/×/g, ' \\times ')
    .replace(/·/g, ' \\cdot ')
    .replace(/∗/g, ' * ')
    .replace(/···/g, ' \\cdots ')
    .replace(/⋯/g, ' \\cdots ')
    .replace(/±/g, ' \\pm ')
    .replace(/−/g, '-')
    .replace(/∂/g, '\\partial ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/μ/g, '\\mu ')
    .replace(/σ/g, '\\sigma ')
    .replace(/λ/g, '\\lambda ')
    .replace(/θ/g, '\\theta ')
    .replace(/π/g, '\\pi ')
    .replace(/φ/g, '\\varphi ')
    .replace(/Φ/g, '\\Phi ')
    .replace(/χ/g, '\\chi ')
    .replace(/ρ/g, '\\rho ')
    .replace(/Γ/g, '\\Gamma ')
    .replace(/δ/g, '\\delta ')
    .replace(/ν/g, '\\nu ')
    .replace(/ε/g, '\\varepsilon ')
    .replace(/ϵ/g, '\\epsilon ')
    .replace(/′/g, "'")
    .replace(/″/g, "''")
    .replace(/⟨/g, '\\langle ')
    .replace(/⟩/g, '\\rangle ')
    .replace(/—/g, '\\text{---}');

  // Convert explicit matrix encoding: [[a, b ; c, d]] -> \begin{pmatrix} a & b \\ c & d \end{pmatrix}
  s = s.replace(/\[\[([^\]]+)\]\]/g, (_, body) => {
    const rows = body
      .split(';')
      .map((r: string) =>
        r
          .split(',')
          .map((c: string) => c.trim())
          .join(' & ')
      )
      .join(' \\\\ ');
    return `\\begin{pmatrix} ${rows} \\end{pmatrix}`;
  });

  // Add subtle thin space before standalone differentials like `dx`, `dy`, `dt`, `du`, `dr`, `d\theta`
  s = s.replace(/(\s)(d[xyzrtuwv]|d\\theta\b)(?![A-Za-z])/g, '$1\\,$2');

  // Ensure space after `=` before `\frac`
  s = s.replace(/=\\frac/g, '= \\frac');

  // Wrap known English words/phrases cleanly in \text{...}
  s = wrapProseWords(s);

  s = s.replace(/\s{2,}/g, ' ').trim();
  return s;
}

export interface MathLineSegments {
  prefix?: string;
  mathLatex: string;
  annotation?: string;
  isPureText?: boolean;
  rawLine: string;
}

// Parse a single ladder rung / formula line into optional English label prefix,
// core LaTeX expression, and optional trailing `[comment]` / explanatory prose.
export function splitLadderLine(line: string): MathLineSegments {
  const trimmed = line.trim();
  if (!trimmed) {
    return { mathLatex: '', isPureText: true, rawLine: line };
  }

  let working = trimmed;
  let annotation: string | undefined;

  // Extract trailing prose note in square brackets if it contains multi-word English explanation
  const bracketNote = working.match(/\s+\[([0-9A-Za-z][^\]]{5,})\]\s*$/);
  if (
    bracketNote &&
    (/\s/.test(bracketNote[1]) &&
      /[a-z]{3,}/.test(bracketNote[1]) &&
      !bracketNote[1].includes('x/L') &&
      !bracketNote[1].includes('y/L'))
  ) {
    annotation = bracketNote[1];
    working = working.slice(0, bracketNote.index).trim();
  } else if (
    bracketNote &&
    /(orders:|arrangements|definition|distributive|complement|intersection|Taylor|independent|which is Gamma|checking|check:|from |Table 16)/.test(
      bracketNote[1]
    )
  ) {
    annotation = bracketNote[1];
    working = working.slice(0, bracketNote.index).trim();
  }

  // Extract optional prose label prefix ending in `:` (such as `Singles:`, `Part (a):`, `Case (i) MB:`, `From Table 16.3:`)
  let prefix: string | undefined;
  const colonMatch = working.match(/^([A-Za-z0-9\s().,'′\-–]+):\s+(.+)$/);
  if (
    colonMatch &&
    !colonMatch[1].includes('=') &&
    !colonMatch[1].includes('/') &&
    colonMatch[1].length <= 36
  ) {
    prefix = colonMatch[1];
    working = colonMatch[2].trim();
  }

  // Pure English narrative sentence (not an equation)
  const isSentenceOnly =
    /^(Distinguishable|Indistinguishable|Every |Each |Note |Since all)/.test(working) &&
    !working.includes('=') &&
    !working.includes('∫') &&
    !working.includes('/');

  if (isSentenceOnly && !prefix) {
    return { rawLine: line, mathLatex: '', isPureText: true };
  }

  // Check for prose-only parentheses like `(% of occasions)` or `(Cauchy distribution)` at the end
  const trailingParensProse = working.match(/\s+(\([a-z%][^)]*\))\s*$/i);
  if (
    trailingParensProse &&
    /[a-z]{4,}/.test(trailingParensProse[1]) &&
    !trailingParensProse[1].includes('=') &&
    !trailingParensProse[1].includes('/') &&
    !/exp|sin|cos|tan|ln|arctan|Pr\(/.test(trailingParensProse[1])
  ) {
    annotation = annotation
      ? `${trailingParensProse[1].slice(1, -1)} · ${annotation}`
      : trailingParensProse[1].slice(1, -1);
    working = working.slice(0, trailingParensProse.index).trim();
  }

  return {
    prefix,
    mathLatex: mathToLatex(working),
    annotation,
    rawLine: line,
  };
}
