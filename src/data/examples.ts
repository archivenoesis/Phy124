import { WorkedExample } from '../types/study';
import {
  binomialPmf,
  nCr,
  normalCdf,
  poissonPmf,
} from '../utils/probabilityMath';

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randChoice = <T,>(arr: T[]): T => arr[randInt(0, arr.length - 1)];

const gcd = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

const frac = (num: number, den: number): string => {
  const n = Math.round(num);
  const d = Math.round(den);
  if (d === 0) return '∞';
  const g = gcd(n, d);
  const sn = n / g;
  const sd = d / g;
  return sd === 1 ? `${sn}` : `${sn}/${sd}`;
};

export const WORKED_EXAMPLES: WorkedExample[] = [
  // 16.1 Venn Diagrams
  {
    id: 'ex-16-1-die-venn',
    topicId: '16.1',
    sourceRef: 'Riley & Hobson §16.1 (Die Venn Diagram)',
    title: 'Die Outcomes in Venn Diagram Regions',
    difficulty: 'Core',
    animationType: 'die-roll',
    defaultParams: { sides: 6, divA: 2, divB: 3 },
    randomizeParams: () => ({
      sides: randChoice([6, 8, 10, 12]),
      divA: 2,
      divB: randChoice([3, 4, 5]),
    }),
    buildInstance: ({ sides, divA, divB }) => {
      const A: number[] = [];
      const B: number[] = [];
      for (let x = 1; x <= sides; x++) {
        if (x % divA === 0) A.push(x);
        if (x % divB === 0) B.push(x);
      }
      const both = A.filter((x) => B.includes(x));
      const aOnly = A.filter((x) => !B.includes(x));
      const bOnly = B.filter((x) => !A.includes(x));
      const union = Array.from(new Set([...A, ...B])).sort((a, b) => a - b);
      const neither = Array.from({ length: sides }, (_, i) => i + 1).filter(
        (x) => !union.includes(x)
      );
      const probUnion = union.length / sides;
      return {
        problem: `A ${sides}-sided die (numbered 1 to ${sides}) is thrown. Let event A be "the number obtained is divisible by ${divA}" and event B be "the number obtained is divisible by ${divB}". Illustrate these events on a Venn diagram and identify A ∩ B, A ∪ B, and ‾(A ∪ B), plus Pr(A ∪ B).`,
        hint: `Place elements common to A and B in the central overlap A ∩ B, then place remaining elements of A and B in their crescents, and remaining sample-space elements outside.`,
        checkPrompt: 'Enter Pr(A ∪ B) as a decimal:',
        expectedNumeric: probUnion,
        tolerance: 0.015,
        unitOrFormat: `${frac(union.length, sides)} = ${probUnion.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'List the sample space S and event subsets A, B',
            detail: `Determine which elements of S = {1, 2, …, ${sides}} belong to A and to B.`,
            ladderLines: [
              `S = {${Array.from({ length: sides }, (_, i) => i + 1).join(', ')}}`,
              `A = {${A.join(', ')}}`,
              `B = {${B.join(', ')}}`,
            ],
          },
          {
            title: 'Populate the 4 mutually exclusive Venn diagram regions',
            detail: 'Determine A ∩ B first, then A − B, B − A, and exterior Ā ∩ B̄.',
            ladderLines: [
              `A ∩ B   = {${both.length ? both.join(', ') : '∅'}}`,
              `A ∩ B̄   = {${aOnly.length ? aOnly.join(', ') : '∅'}}`,
              `Ā ∩ B   = {${bOnly.length ? bOnly.join(', ') : '∅'}}`,
              `‾(A ∪ B) = Ā ∩ B̄ = {${neither.length ? neither.join(', ') : '∅'}}`,
              `A ∪ B   = {${union.join(', ')}}`,
            ],
          },
          {
            title: 'Apply Pr(A ∪ B) = Pr(A) + Pr(B) − Pr(A ∩ B)',
            detail: 'Since all faces are equally likely, count elements over |S|.',
            ladderLines: [
              `Pr(A ∪ B) = ${A.length}/${sides} + ${B.length}/${sides} − ${both.length}/${sides}`,
              `          = ${union.length}/${sides} = ${frac(union.length, sides)} = ${probUnion.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `A ∩ B = {${both.join(', ') || '∅'}}, A ∪ B = {${union.join(', ')}}, ‾(A ∪ B) = {${neither.join(', ') || '∅'}}, Pr(A ∪ B) = ${frac(union.length, sides)}.`,
      };
    },
  },
  {
    id: 'ex-16-1-algebra-proof',
    topicId: '16.1',
    sourceRef: 'Riley & Hobson §16.1 (Set Algebra Proofs)',
    title: 'Algebraic Set Identities & Event Equation for X',
    difficulty: 'Core',
    animationType: 'set-algebra',
    defaultParams: { variant: 3 },
    randomizeParams: () => ({ variant: randChoice([1, 2, 3]) }),
    buildInstance: ({ variant }) =>
      variant === 1
        ? {
            problem:
              'Prove algebraically using distributive, identity, and complement laws that (i) A ∪ (A ∩ B) = A, A ∩ (A ∪ B) = A, and (ii) (A − B) ∪ (A ∩ B) = A.',
            hint: 'Write A = A ∩ S (or A = A ∪ ∅) in (i), and substitute A − B = A ∩ B̄ in (ii).',
            ladderSteps: [
              {
                title: 'Part (i): Rewrite A as A ∩ S and factor',
                detail: 'Use distributive law A ∩ (S ∪ B) = (A ∩ S) ∪ (A ∩ B) and absorption S ∪ B = S.',
                ladderLines: [
                  'A ∪ (A ∩ B) = (A ∩ S) ∪ (A ∩ B)',
                  '            = A ∩ (S ∪ B)',
                  '            = A ∩ S = A',
                  'A ∩ (A ∪ B) = (A ∪ ∅) ∩ (A ∪ B)',
                  '            = A ∪ (∅ ∩ B) = A ∪ ∅ = A',
                ],
              },
              {
                title: 'Part (ii): Express A − B as A ∩ B̄',
                detail: 'Factor out A and apply B̄ ∪ B = S.',
                ladderLines: [
                  '(A − B) ∪ (A ∩ B) = (A ∩ B̄) ∪ (A ∩ B)',
                  '                  = A ∩ (B̄ ∪ B)',
                  '                  = A ∩ S = A',
                ],
              },
            ],
            finalAnswer: 'Each left-hand side reduces step-by-step to A.',
          }
        : variant === 2
          ? {
              problem:
                "Using De Morgan's laws and distributive laws, simplify ‾(Ā ∪ B) ∪ (A ∩ B).",
              hint: "Complement each member inside ‾(Ā ∪ B) and flip ∪ to ∩.",
              ladderSteps: [
                {
                  title: "Apply De Morgan's law to ‾(Ā ∪ B)",
                  detail: 'Double complement ‾(Ā) = A.',
                  ladderLines: [
                    '‾(Ā ∪ B) ∪ (A ∩ B) = (‾(Ā) ∩ B̄) ∪ (A ∩ B)',
                    '                   = (A ∩ B̄) ∪ (A ∩ B)',
                  ],
                },
                {
                  title: 'Distribute and reduce via B̄ ∪ B = S',
                  detail: 'Factor A out of both intersections.',
                  ladderLines: ['= A ∩ (B̄ ∪ B)', '= A ∩ S = A'],
                },
              ],
              finalAnswer: '‾(Ā ∪ B) ∪ (A ∩ B) = A.',
            }
          : {
              problem:
                'Two events X, A, B satisfy ‾(X ∪ A) ∪ ‾(X ∪ Ā) = B. Solve algebraically for X in terms of A and B.',
              hint: "Take the complement of both sides of ‾(X ∪ A) ∪ ‾(X ∪ Ā) = B and apply De Morgan's laws.",
              ladderSteps: [
                {
                  title: "Take the complement of both sides via De Morgan's law",
                  detail: 'Use ‾(U ∪ V) = Ū ∩ V̄ and double-complement cancellation.',
                  ladderLines: [
                    '‾(X ∪ A) ∪ ‾(X ∪ Ā) = B',
                    '⇒ B̄ = ‾[ ‾(X ∪ A) ∪ ‾(X ∪ Ā) ]',
                    '    = ‾[‾(X ∪ A)] ∩ ‾[‾(X ∪ Ā)]',
                    '    = (X ∪ A) ∩ (X ∪ Ā)',
                  ],
                },
                {
                  title: 'Apply distributive law of ∪ over ∩',
                  detail: 'Factor out X, leaving A ∩ Ā = ∅.',
                  ladderLines: [
                    'B̄ = X ∪ (A ∩ Ā)',
                    '  = X ∪ ∅',
                    '  = X   ⇒   X = B̄',
                  ],
                },
              ],
              finalAnswer: 'X = B̄.',
            },
  },

  // 16.2 Probability & Bayes
  {
    id: 'ex-16-2-ace-spade',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.1 (Eq. 16.9 & 16.15 Cards)',
    title: 'Drawing an Ace or a Spade (or Even Card): Addition Laws',
    difficulty: 'Core',
    animationType: 'card-draw',
    defaultParams: { includeEven: 0 },
    randomizeParams: () => ({ includeEven: randChoice([0, 1]) }),
    buildInstance: ({ includeEven }) => {
      if (includeEven === 0) {
        return {
          problem:
            'Calculate the probability of drawing an ace or a spade from a pack of 52 cards.',
          hint: 'Use the general two-event addition law Pr(A ∪ B) = Pr(A) + Pr(B) − Pr(A ∩ B).',
          checkPrompt: 'Enter Pr(A ∪ B) as a decimal:',
          expectedNumeric: 4 / 13,
          tolerance: 0.01,
          unitOrFormat: '16/52 = 4/13 ≈ 0.3077',
          ladderSteps: [
            {
              title: 'Identify individual and joint probabilities',
              detail: 'A = card is an ace; B = card is a spade; A ∩ B = ace of spades.',
              ladderLines: [
                'Pr(A) = 4/52',
                'Pr(B) = 13/52',
                'Pr(A ∩ B) = 1/52   (ace of spades)',
              ],
            },
            {
              title: 'Substitute into (16.9): Pr(A ∪ B) = Pr(A) + Pr(B) − Pr(A ∩ B)',
              detail: 'Subtract Pr(A ∩ B) so the ace of spades is not counted twice.',
              ladderLines: [
                'Pr(A ∪ B) = 4/52 + 13/52 − 1/52',
                '          = 16/52 = 4/13',
                `          = ${(4 / 13).toFixed(4)}`,
              ],
            },
          ],
          finalAnswer: `Pr(A ∪ B) = 16/52 = 4/13 (≈ ${(4 / 13).toFixed(4)}).`,
        };
      }
      return {
        problem:
          'Calculate the probability of drawing from a pack of cards one that is an ace (A) or is a spade (B) or shows an even number {2, 4, 6, 8, 10} (C).',
        hint: 'Use three-event inclusion-exclusion (16.15); note A and C are mutually exclusive.',
        checkPrompt: 'Enter Pr(A ∪ B ∪ C) as a decimal:',
        expectedNumeric: 31 / 52,
        tolerance: 0.01,
        unitOrFormat: `31/52 ≈ ${(31 / 52).toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Evaluate single-event and two-fold intersection probabilities',
            detail: '20 cards show an even number {2,4,6,8,10}; 5 of them are spades; none are aces.',
            ladderLines: [
              'Pr(A) = 4/52,   Pr(B) = 13/52,   Pr(C) = 20/52',
              'Pr(A ∩ B) = 1/52,   Pr(A ∩ C) = 0,   Pr(B ∩ C) = 5/52',
              'Pr(A ∩ B ∩ C) = 0   (since A and C are mutually exclusive)',
            ],
          },
          {
            title: 'Substitute into three-event addition law (16.15)',
            detail: 'Combine terms in units of 1/52.',
            ladderLines: [
              'Pr(A ∪ B ∪ C) = (1/52)[ (4 + 13 + 20) − (1 + 0 + 5) + 0 ]',
              '              = 31/52',
              `              = ${(31 / 52).toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `Pr(A ∪ B ∪ C) = 31/52 (≈ ${(31 / 52).toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-2-biased-die',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.1 & §16.5.4',
    title: 'Biased Six-Sided Die: Normalization, Mean, 2nd Moment & Direct Variance',
    difficulty: 'Core',
    animationType: 'die-roll',
    defaultParams: { w1: 0.5, w6: 2 },
    randomizeParams: () => ({
      w1: randChoice([0.5, 1, 1.5]),
      w6: randChoice([2, 3, 4]),
    }),
    buildInstance: ({ w1, w6 }) => {
      // Write weights over 2 so integer fractions work cleanly (e.g. w1=0.5 -> n1=1, d=2)
      const scale = w1 % 1 === 0 ? 1 : 2;
      const numWeights = [w1, 1, 1, 1, 1, w6].map((w) => Math.round(w * scale));
      const coeffSumNum = numWeights.reduce((a, b) => a + b, 0); // e.g. 13 for (1,2,2,2,2,4)/2
      // p * (coeffSumNum / scale) = 1 => p = scale / coeffSumNum
      const pFrac = frac(scale, coeffSumNum);
      const pVal = scale / coeffSumNum;

      const probs = numWeights.map((w) => w / coeffSumNum);
      const mu = probs.reduce((acc, pr, idx) => acc + (idx + 1) * pr, 0);
      const muNumCoeff = numWeights.reduce((acc, w, idx) => acc + (idx + 1) * w, 0); // 53 for default -> E[X] = (53/2)p = 53/13
      const muFrac = frac(muNumCoeff, coeffSumNum);

      const ex2Coeff = numWeights.reduce(
        (acc, w, idx) => acc + (idx + 1) * (idx + 1) * w,
        0
      ); // 253 -> (253/2)p = 253/13
      const ex2 = ex2Coeff / coeffSumNum;
      const ex2Frac = frac(ex2Coeff, coeffSumNum);

      // Direct variance via textbook definition (16.48): sum (x_j - mu)^2 f(x_j)
      const devTerms = [1, 2, 3, 4, 5, 6].map((x, idx) => ({
        x,
        coeffLabel: idx === 0 ? `${w1}p` : idx === 5 ? `${w6}p` : 'p',
        sqDiff: Math.pow(x - mu, 2),
        contrib: Math.pow(x - mu, 2) * probs[idx],
      }));
      const variance = devTerms.reduce((a, t) => a + t.contrib, 0);

      const evenNum = numWeights[1] + numWeights[3] + numWeights[5];
      const evenProb = evenNum / coeffSumNum;

      return {
        problem: `A biased six-sided die has probabilities ${w1 === 0.5 ? '½' : w1}p, p, p, p, p, ${w6}p of showing 1, 2, 3, 4, 5, 6 respectively. Using Riley & Hobson's method, find p, Pr(even), the mean E[X] (§16.5.4), the second moment E[X²], and the variance V[X] directly from its definition Σ(xⱼ − μ)²f(xⱼ).`,
        hint: 'Normalize via Pr(S) = 1 to solve p, sum x_j f(x_j) and x_j² f(x_j), then evaluate V[X] term-by-term from (16.48): Σ (x_j − μ)² f(x_j).',
        checkPrompt: 'Enter the mean E[X] as a decimal:',
        expectedNumeric: mu,
        tolerance: 0.02,
        unitOrFormat: `${muFrac} = ${mu.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Normalize probabilities by setting Pr(1 ∪ 2 ∪ 3 ∪ 4 ∪ 5 ∪ 6) = Pr(S) = 1',
            detail: 'Since faces 1–6 are mutually exclusive and exhaust S, sum their probabilities.',
            ladderLines: [
              `Pr(S) = ${w1}p + p + p + p + p + ${w6}p = ${frac(coeffSumNum, scale)}p`,
              `      ⇒ ${frac(coeffSumNum, scale)}p = 1   ⇒   p = ${pFrac} (${pVal.toFixed(5)})`,
              `Pr(even) = Pr(2 ∪ 4 ∪ 6) = (1 + 1 + ${w6})p = ${frac(evenNum, scale)}p = ${frac(evenNum, coeffSumNum)} (${evenProb.toFixed(4)})`,
            ],
          },
          {
            title: 'Compute first moment μ = E[X] and second moment E[X²] (§16.5.4)',
            detail: 'Evaluate sums (16.46) and (16.49) directly.',
            ladderLines: [
              `E[X]  = 1×(${w1}p) + 2p + 3p + 4p + 5p + 6×(${w6}p)`,
              `      = ${frac(muNumCoeff, scale)}p = ${frac(muNumCoeff, scale)} × ${pFrac} = ${muFrac} = ${mu.toFixed(4)}`,
              `E[X²] = 1²×(${w1}p) + 2²p + 3²p + 4²p + 5²p + 6²×(${w6}p)`,
              `      = ${frac(ex2Coeff, scale)}p = ${ex2Frac} = ${ex2.toFixed(4)}`,
            ],
          },
          {
            title: 'Calculate Variance directly from definition (16.48): V[X] = Σ (xⱼ − μ)² f(xⱼ)',
            detail: 'Substitute μ directly into each squared deviation term (as done in Riley & Hobson §16.5.4).',
            ladderLines: [
              `V[X] = (1 − μ)²(${w1}p) + (2 − μ)²p + (3 − μ)²p`,
              `     + (4 − μ)²p + (5 − μ)²p + (6 − μ)²(${w6}p)`,
              `     = ${devTerms.map((t) => `${t.contrib.toFixed(4)}`).join(' + ')}`,
              `     = ${variance.toFixed(4)}   [check: E[X²] − μ² = ${(ex2 - mu * mu).toFixed(4)}]`,
            ],
          },
        ],
        finalAnswer: `p = ${pFrac}, Pr(even) = ${frac(evenNum, coeffSumNum)}, μ = ${muFrac}, E[X²] = ${ex2Frac}, V[X] = ${variance.toFixed(4)}.`,
      };
    },
  },
  {
    id: 'ex-16-2-two-aces',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.2 (Conditional Draws)',
    title: 'Drawing Two Aces: With vs. Without Replacement',
    difficulty: 'Core',
    animationType: 'card-draw',
    defaultParams: { targetCount: 4 },
    randomizeParams: () => ({
      targetCount: randChoice([4, 12, 13]),
    }),
    buildInstance: ({ targetCount }) => {
      const label =
        targetCount === 4 ? 'aces' : targetCount === 12 ? 'picture cards (J/Q/K)' : 'spades';
      const pA = frac(targetCount, 52);
      const pWith = (targetCount / 52) * (targetCount / 52);
      const pWithout = (targetCount / 52) * ((targetCount - 1) / 51);
      return {
        problem: `Find the probability of drawing two ${label} at random from a pack of 52 cards (i) when the first card drawn is replaced at random before the second is drawn, and (ii) when the first card is put aside after being drawn.`,
        hint: 'Use Pr(A ∩ B) = Pr(A) Pr(B | A), checking whether Pr(B | A) equals Pr(B).',
        checkPrompt: 'Enter the WITHOUT-replacement probability as a decimal:',
        expectedNumeric: pWithout,
        tolerance: 0.002,
        unitOrFormat: `${frac(targetCount * (targetCount - 1), 2652)} = ${pWithout.toFixed(5)}`,
        ladderSteps: [
          {
            title: 'Part (i): With replacement (A and B are independent)',
            detail: `Pr(A) = ${targetCount}/52 = ${pA}; replacing the card gives Pr(B | A) = Pr(B) = ${pA}.`,
            ladderLines: [
              `Pr(A ∩ B) = Pr(A) Pr(B)`,
              `          = (${pA}) × (${pA})`,
              `          = ${frac(targetCount * targetCount, 2704)} = ${pWith.toFixed(5)}`,
            ],
          },
          {
            title: 'Part (ii): Without replacement (A and B are dependent)',
            detail: `With one target card set aside, ${targetCount - 1} target cards remain out of 51, so Pr(B | A) = ${targetCount - 1}/51.`,
            ladderLines: [
              `Pr(A ∩ B) = Pr(A) Pr(B | A)`,
              `          = (${pA}) × (${targetCount - 1}/51)`,
              `          = ${frac(targetCount * (targetCount - 1), 2652)} = ${pWithout.toFixed(5)}`,
            ],
          },
        ],
        finalAnswer: `(i) ${frac(targetCount * targetCount, 2704)} (${pWith.toFixed(5)}); (ii) ${frac(targetCount * (targetCount - 1), 2652)} (${pWithout.toFixed(5)}).`,
      };
    },
  },
  {
    id: 'ex-16-2-traffic',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.2 (Figure 16.5 Traffic Islands)',
    title: 'One-Way Traffic Islands Routing (Total Probability Law)',
    difficulty: 'Intermediate',
    animationType: 'traffic-roads',
    defaultParams: { roadsA1: 3, roadsA2: 3, roadsA4: 2 },
    randomizeParams: () => ({
      roadsA1: randChoice([2, 3, 4]),
      roadsA2: randChoice([2, 3, 4]),
      roadsA4: randChoice([2, 3, 4]),
    }),
    buildInstance: ({ roadsA1, roadsA2, roadsA4 }) => {
      const p1 = 1 / roadsA1;
      const p2 = 1 / roadsA2;
      const p4 = 1 / roadsA4;
      const lcm = roadsA1 * roadsA2 * roadsA4;
      const numSum = lcm / roadsA1 + lcm / roadsA2 + lcm / roadsA4;
      const exactFrac = frac(numSum, 4 * lcm);
      const total = 0.25 * (p1 + p2 + p4);
      const a4Text =
        roadsA4 === 2
          ? '2 of 4 outgoing roads reach B (so Pr(B | A₄) = 2/4 = 1/2)'
          : `1 of ${roadsA4} outgoing roads reaches B`;
      return {
        problem: `A collection of traffic islands is connected by one-way roads (Fig. 16.5). Leaving O, a driver passes through A₁, A₂, A₃, or A₄ with equal probability Pr(Aᵢ) = 1/4. From A₁, 1 of ${roadsA1} roads reaches B; from A₂, 1 of ${roadsA2} reaches B; A₃ has 0 roads to B; and from A₄, ${a4Text}. What is the probability of arriving at B?`,
        hint: 'Since {A₁, A₂, A₃, A₄} form a complete set of mutually exclusive events, apply total probability law (16.24): Pr(B) = Σᵢ Pr(Aᵢ) Pr(B | Aᵢ).',
        checkPrompt: 'Enter Pr(B) as a decimal:',
        expectedNumeric: total,
        tolerance: 0.01,
        unitOrFormat: `${exactFrac} = ${total.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Identify prior probabilities and conditional exit probabilities',
            detail: 'At O and each island, the driver chooses a direction uniformly at random.',
            ladderLines: [
              `Pr(Aᵢ) = 1/4   for i = 1, 2, 3, 4`,
              `Pr(B | A₁) = 1/${roadsA1},   Pr(B | A₂) = 1/${roadsA2},   Pr(B | A₃) = 0,   Pr(B | A₄) = ${roadsA4 === 2 ? '2/4 = 1/2' : `1/${roadsA4}`}`,
            ],
          },
          {
            title: 'Apply the Total Probability Law (16.24)',
            detail: 'Sum Pr(Aᵢ) Pr(B | Aᵢ) over i = 1, 2, 3, 4.',
            ladderLines: [
              `Pr(B) = Σᵢ Pr(Aᵢ) Pr(B | Aᵢ)`,
              `      = (1/4)( 1/${roadsA1} + 1/${roadsA2} + 0 + 1/${roadsA4} )`,
              `      = ${exactFrac}`,
              `      = ${total.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `Pr(B) = ${exactFrac} (${total.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-2-bayes-disease',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.3 (Bayes Disease Test)',
    title: "Bayes' Theorem: Rare Disease Blood Screening Test",
    difficulty: 'Core',
    animationType: 'bayes-cohort',
    defaultParams: { prevPer10k: 1, sensPct: 99.99, fpPct: 0.02 },
    randomizeParams: () => ({
      prevPer10k: randChoice([5, 10, 50, 100]),
      sensPct: randChoice([95, 98, 99]),
      fpPct: randChoice([0.5, 1, 2]),
    }),
    buildInstance: ({ prevPer10k, sensPct, fpPct }) => {
      const aNum = prevPer10k;
      const aBarNum = 10000 - prevPer10k;
      const bGivenANum = Math.round(sensPct * 100); // out of 10000
      const bGivenABarNum = Math.round(fpPct * 100); // out of 10000
      const numExact = aNum * bGivenANum;
      const fpExact = aBarNum * bGivenABarNum;
      const denExact = numExact + fpExact;
      const post = numExact / denExact;
      const exactFrac = frac(numExact, denExact);
      return {
        problem: `A blood test for a disease produces a positive result in ${sensPct}% of infected cases and in ${fpPct}% of uninfected cases. In the general population, ${prevPer10k} person(s) in 10,000 is infected. A person is selected at random and tests positive. What is the probability that the individual is actually infected?`,
        hint: "Apply Bayes' theorem (16.27): Pr(A | B) = Pr(A)Pr(B | A) / [Pr(A)Pr(B | A) + Pr(Ā)Pr(B | Ā)], writing all probabilities as fractions over 10,000 just like the textbook.",
        checkPrompt: 'Enter Pr(A | B) as a decimal (between 0 and 1):',
        expectedNumeric: post,
        tolerance: 0.015,
        unitOrFormat: `${exactFrac} = ${post.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Define events A, B and express textbook probabilities as exact fractions',
            detail: 'Let A = infected, Ā = uninfected, and B = positive blood test.',
            ladderLines: [
              `Pr(A)     = ${aNum}/10000,   Pr(Ā) = 1 − Pr(A) = ${aBarNum}/10000`,
              `Pr(B | A) = ${bGivenANum}/10000,   Pr(B | Ā) = ${bGivenABarNum}/10000`,
            ],
          },
          {
            title: "Substitute directly into Bayes' formula (16.27)",
            detail: 'Evaluate numerator and denominator in exact textbook fractional form.',
            ladderLines: [
              `Pr(A | B) = [ Pr(A) Pr(B | A) ] / [ Pr(A) Pr(B | A) + Pr(Ā) Pr(B | Ā) ]`,
              `          = [ (${aNum}/10000) × (${bGivenANum}/10000) ] / [ (${aNum}/10000)×(${bGivenANum}/10000) + (${aBarNum}/10000)×(${bGivenABarNum}/10000) ]`,
              `          = ${numExact.toLocaleString()} / ( ${numExact.toLocaleString()} + ${fpExact.toLocaleString()} )`,
              `          = ${exactFrac} = ${post.toFixed(4)}   (${(post * 100).toFixed(2)}%)`,
            ],
          },
        ],
        finalAnswer: `Pr(A | B) = ${exactFrac} (${(post * 100).toFixed(2)}% chance).`,
      };
    },
  },
  {
    id: 'ex-16-2-four-cards',
    topicId: '16.2',
    sourceRef: 'Riley & Hobson §16.2.1 (4-Event Inclusion-Exclusion)',
    title: 'Four-Event Inclusion-Exclusion on a 52-Card Deck',
    difficulty: 'Intermediate',
    animationType: 'card-draw',
    defaultParams: { honorRanks: 5 },
    randomizeParams: () => ({ honorRanks: randChoice([3, 4, 5]) }),
    buildInstance: ({ honorRanks }) => {
      const nA = 4;
      const nB = 13;
      const nC = 2 * honorRanks;
      const nD = 2;
      const nAB = 1;
      const nAC = 2;
      const nAD = 2;
      const nBC = honorRanks;
      const nBD = 1;
      const nCD = 2;
      const nABC = 1;
      const nABD = 1;
      const nACD = 2;
      const nBCD = 1;
      const nABCD = 1;
      const sum1 = nA + nB + nC + nD;
      const sum2 = nAB + nAC + nAD + nBC + nBD + nCD;
      const sum3 = nABC + nABD + nACD + nBCD;
      const count = sum1 - sum2 + sum3 - nABCD;
      const prob = count / 52;
      const honorDesc =
        honorRanks === 5
          ? 'ace, king, queen, jack or 10'
          : honorRanks === 4
            ? 'ace, king, queen or jack'
            : 'ace, king or queen';
      return {
        problem: `Find the probability of drawing from a 52-card pack a card having at least one of: A = ace, B = spade, C = black honor card (${honorDesc}), D = black ace.`,
        hint: 'Measure all probabilities in units of 1/52 and substitute into 4-event inclusion-exclusion equation (16.16).',
        checkPrompt: 'Enter Pr(A ∪ B ∪ C ∪ D) as a decimal:',
        expectedNumeric: prob,
        tolerance: 0.01,
        unitOrFormat: `${count}/52 = ${frac(count, 52)} = ${prob.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'List single-event & two-fold intersection numerators (in units of 1/52)',
            detail: 'Evaluate sizes of individual sets and all ⁴C₂ = 6 pairs.',
            ladderLines: [
              `Pr(A)=${nA}, Pr(B)=${nB}, Pr(C)=${nC}, Pr(D)=${nD}  (× 1/52)`,
              `Pr(A∩B)=${nAB}, Pr(A∩C)=${nAC}, Pr(A∩D)=${nAD}, Pr(B∩C)=${nBC}, Pr(B∩D)=${nBD}, Pr(C∩D)=${nCD}  (× 1/52)`,
            ],
          },
          {
            title: 'List three-fold & four-fold intersection numerators (in units of 1/52)',
            detail: 'Only the ace of spades satisfies all four conditions simultaneously.',
            ladderLines: [
              `Pr(A∩B∩C)=${nABC}, Pr(A∩B∩D)=${nABD}, Pr(A∩C∩D)=${nACD}, Pr(B∩C∩D)=${nBCD}  (× 1/52)`,
              `Pr(A∩B∩C∩D) = 1/52   (ace of spades)`,
            ],
          },
          {
            title: 'Substitute into (16.16)',
            detail: 'Compute alternating sums in units of 1/52.',
            ladderLines: [
              `P = (1/52) [ (${nA} + ${nB} + ${nC} + ${nD}) − (${nAB} + ${nAC} + ${nAD} + ${nBC} + ${nBD} + ${nCD}) + (${nABC} + ${nABD} + ${nACD} + ${nBCD}) − (${nABCD}) ]`,
              `  = ${count}/52 = ${frac(count, 52)} = ${prob.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `Pr(A ∪ B ∪ C ∪ D) = ${count}/52 = ${frac(count, 52)} (≈ ${prob.toFixed(4)}).`,
      };
    },
  },

  // 16.3 Permutations, Combinations & Particle Statistics
  {
    id: 'ex-16-3-birthday',
    topicId: '16.3',
    sourceRef: 'Riley & Hobson §16.3.1 (Birthday Problem & Stirling)',
    title: 'The Birthday Problem: Factorial Ratio & Stirling Approximation',
    difficulty: 'Intermediate',
    animationType: 'birthday-sim',
    defaultParams: { k: 23 },
    randomizeParams: () => ({ k: randChoice([10, 15, 20, 23, 30, 50]) }),
    buildInstance: ({ k }) => {
      let distinct = 1;
      for (let i = 0; i < k; i++) distinct *= (365 - i) / 365;
      const match = 1 - distinct;
      const stirling =
        1 - Math.exp(-k) * Math.pow(365 / (365 - k), 365 - k + 0.5);
      return {
        problem: `Find the probability that in a group of k = ${k} people at least two have the same birthday (ignoring 29 February).`,
        hint: 'Follow Riley & Hobson §16.3.1: treat all outcomes as sampling 365 days WITH replacement (365^k) and distinct birthdays as sampling WITHOUT replacement (³⁶⁵P_k = 365!/(365 − k)!).',
        checkPrompt: 'Enter q = Pr(at least two share a birthday) as a decimal:',
        expectedNumeric: match,
        tolerance: 0.015,
        unitOrFormat: `${match.toFixed(3)} (${(match * 100).toFixed(1)}%)`,
        ladderSteps: [
          {
            title: 'Count outcomes with replacement vs. distinct birthdays without replacement',
            detail: 'Pointing to birthdays on a year planner gives 365^k total sequences; crossing off used days gives ³⁶⁵P_k distinct sequences.',
            ladderLines: [
              `Total outcomes (with replacement)    = 365^${k}`,
              `All-distinct (without replacement) = ³⁶⁵P_${k} = 365! / (365 − ${k})!`,
              `p = Pr(all distinct) = 365! / [ (365 − ${k})! · 365^${k} ]`,
            ],
          },
          {
            title: "Use complement rule q = 1 − p & Stirling's approximation",
            detail: 'Textbook applies n! ~ √(2πn) (n/e)^n to obtain a closed evaluation.',
            ladderLines: [
              `q = 1 − p = 1 − 365! / [ ${365 - k}! · 365^${k} ] = ${match.toFixed(4)}`,
              `Stirling approx: q ≈ 1 − e^(−${k}) · (365 / ${365 - k})^(${365 - k + 0.5}) = ${stirling.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `q = ${match.toFixed(3)} (exact = ${match.toFixed(4)}, Stirling ≈ ${stirling.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-3-snooker-cards',
    topicId: '16.3',
    sourceRef: 'Riley & Hobson §16.3.1–16.3.2 (Snooker & 13-Card Deal)',
    title: 'Snooker Balls Permutations & 13-Card Hand Factorial Cancellation',
    difficulty: 'Core',
    animationType: 'card-draw',
    defaultParams: { aces: 2, reds: 15 },
    randomizeParams: () => ({
      aces: randChoice([1, 2, 3]),
      reds: randChoice([10, 12, 15]),
    }),
    buildInstance: ({ aces, reds }) => {
      const snookerTotal = 7 + reds;
      let snookerArr = 1;
      for (let i = reds + 1; i <= snookerTotal; i++) snookerArr *= i;

      const numFactors: number[] = [];
      for (let i = 1; i <= aces; i++) numFactors.push(4 - aces + i); // e.g. for aces=2: 3,4
      const aceDenom = aces === 2 ? '2' : aces === 3 ? '6' : '1';
      // 48C(13-k) / 52C13 * 4Ck = [4!/(k!(4-k)!)] * [48!/((13-k)!(35+k)!)] * [13! 39! / 52!]
      // = [4!/(k!(4-k)!)] * [(13-k+1)...13 * (35+k+1)...39] / (49*50*51*52)
      const seq13: number[] = [];
      for (let i = 13 - aces + 1; i <= 13; i++) seq13.push(i);
      const seq39: number[] = [];
      for (let i = 35 + aces + 1; i <= 39; i++) seq39.push(i);
      const nonAceNum = [...seq13, ...seq39].map((x) => `(${x})`).join('');

      const aceWays = nCr(4, aces);
      const nonAceWays = nCr(48, 13 - aces);
      const totalHands = nCr(52, 13);
      const prob = (aceWays * nonAceWays) / totalHands;

      return {
        problem: `(a) A set of snooker balls consists of 7 distinct colored balls (white, yellow, green, brown, blue, pink, black) and ${reds} indistinguishable reds. How many distinguishable permutations are there? (b) A hand of 13 playing cards is dealt from a well-shuffled pack of 52. What is the probability the hand contains exactly ${aces} ace(s)?`,
        hint: `Write each combination in factorial form [4!/(k!(4−k)!)] · [48!/((13−k)!(35+k)!)] · [13!39!/52!] and cancel factors instead of multiplying 11-digit numbers.`,
        checkPrompt: `Enter Pr(${aces} ace(s)) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.01,
        unitOrFormat: `${prob.toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Part (a): Accounting for every group of identical balls (16.32)',
            detail: `Write each (1!) explicitly so the sum of denominator arguments equals ${snookerTotal} (Riley & Hobson check).`,
            ladderLines: [
              `Total = ${snookerTotal}! / [ (1!)(1!)(1!)(1!)(1!)(1!)(1!)(${reds}!) ]`,
              `      = ${snookerTotal}! / ${reds}! = ${snookerArr.toLocaleString()}`,
            ],
          },
          {
            title: `Part (b): Expand combinations into factorials and cancel cleanly`,
            detail: '48!/52! = 1/[(49)(50)(51)(52)], while 13!/(13−k)! and 39!/(35+k)! cancel to short products.',
            ladderLines: [
              `Pr(${aces} aces) = (⁴C_${aces} · ⁴⁸C_${13 - aces}) / ⁵²C₁₃`,
              `            = [ 4! / (${aces}!${4 - aces}!) ] · [ 48! / (${13 - aces}!${35 + aces}!) ] · [ 13! 39! / 52! ]`,
              `            = [ ${numFactors.map((x) => `(${x})`).join('')} / ${aceDenom} ] · [ ${nonAceNum} / ((49)(50)(51)(52)) ]`,
              `            = ${prob.toFixed(3)}   (${prob.toFixed(5)})`,
            ],
          },
        ],
        finalAnswer: `(a) ${snookerTotal}!/${reds}! = ${snookerArr.toLocaleString()}; (b) ${prob.toFixed(3)}.`,
      };
    },
  },
  {
    id: 'ex-16-3-bridge-deal',
    topicId: '16.3',
    sourceRef: 'Riley & Hobson §16.3.2 (Bridge 4-Hand Aces Deal)',
    title: 'Bridge Deal: Probability Each of 4 Players Receives an Ace',
    difficulty: 'Intermediate',
    animationType: 'card-draw',
    defaultParams: { cardsPerHand: 13 },
    randomizeParams: () => ({ cardsPerHand: randChoice([13, 12, 10]) }),
    buildInstance: ({ cardsPerHand }) => {
      const N = 4 * cardsPerHand;
      const nonAcesPerHand = cardsPerHand - 1;
      const denomProd = N * (N - 1) * (N - 2) * (N - 3);
      const prob = (24 * Math.pow(cardsPerHand, 4)) / denomProd;
      return {
        problem: `In a 4-player card deal from a ${N}-card pack (containing 4 Aces), each of 4 players is dealt ${cardsPerHand} cards. Using multinomial partitions (16.35) three times, find the probability that each player is dealt exactly one Ace.`,
        hint: `Total deals = ${N}!/(${cardsPerHand}!)⁴; ace assignments = 4!/(1!1!1!1!) = 4!; remaining ${N - 4} non-aces dealt in ${N - 4}!/(${nonAcesPerHand}!)⁴ ways.`,
        checkPrompt: 'Enter the probability as a decimal:',
        expectedNumeric: prob,
        tolerance: 0.008,
        unitOrFormat: `${prob.toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Apply multinomial partitioning (16.35) three times',
            detail: 'Count total deals, ways to deal 1 ace per hand, and ways to deal remaining cards.',
            ladderLines: [
              `Total distinct deals    = ${N}! / (${cardsPerHand}! ${cardsPerHand}! ${cardsPerHand}! ${cardsPerHand}!)`,
              `Deal 4 aces (1 each)    = 4! / (1! 1! 1! 1!) = 4! = 24`,
              `Deal remaining ${N - 4} cards = ${N - 4}! / (${nonAcesPerHand}! ${nonAcesPerHand}! ${nonAcesPerHand}! ${nonAcesPerHand}!)`,
            ],
          },
          {
            title: 'Divide favorable deals by total deals and cancel factorials',
            detail: `Every (${cardsPerHand}! / ${nonAcesPerHand}!) simplifies directly to ${cardsPerHand}.`,
            ladderLines: [
              `Pr(1 ace each) = 4! · [ ${N - 4}! / (${nonAcesPerHand}!)⁴ ] · [ (${cardsPerHand}!)⁴ / ${N}! ]`,
              `               = 24 · (${cardsPerHand})⁴ / [ (${N - 3})(${N - 2})(${N - 1})(${N}) ]`,
              `               = ${prob.toFixed(3)}   (${prob.toFixed(5)})`,
            ],
          },
        ],
        finalAnswer: `Pr(1 ace per player) = ${prob.toFixed(3)} (exact = ${prob.toFixed(5)}).`,
      };
    },
  },
  {
    id: 'ex-16-3-bridge-aces',
    topicId: '16.3',
    sourceRef: 'Riley & Hobson §16.3.2 (Quantum Particle Statistics)',
    title: 'Quantum Energy Level Microstates: MB, BE, and FD Statistics',
    difficulty: 'Intermediate',
    animationType: 'quantum-states',
    defaultParams: { nParticles: 3, gStates: 5 },
    randomizeParams: () => ({
      nParticles: randChoice([2, 3, 4]),
      gStates: randChoice([4, 5, 6, 7]),
    }),
    buildInstance: ({ nParticles, gStates }) => {
      const wMB = Math.pow(gStates, nParticles);
      const wBE = nCr(nParticles + gStates - 1, nParticles);
      const wFD = nCr(gStates, nParticles);
      return {
        problem: `A physical system has energy levels Eᵢ with degeneracies gᵢ. Focusing on a level holding nᵢ = ${nParticles} non-interacting particles across gᵢ = ${gStates} degenerate quantum states, compute the level multiplicity wᵢ and write the full system weight W{nᵢ} for: (i) distinguishable particles with no state restriction (MB), (ii) indistinguishable with no state restriction (BE), and (iii) indistinguishable with ≤ 1 per state (FD).`,
        hint: 'Follow Riley & Hobson §16.3.2 two-stage derivation: level prefactor N!/(n₁!···n_R!) times ∏ wᵢ for distinguishable, vs. ∏ wᵢ alone for indistinguishable.',
        checkPrompt: 'Enter the Bose–Einstein multiplicity w_BE for this level:',
        expectedNumeric: wBE,
        tolerance: 0.5,
        unitOrFormat: `${wBE} states`,
        ladderSteps: [
          {
            title: 'Stage 1: Distributing N particles into R energy levels',
            detail: 'Determine whether swapping particles between levels produces a new microstate.',
            ladderLines: [
              'Distinguishable levels prefactor: N! / (n₁! n₂! ··· n_R!)',
              'Indistinguishable levels prefactor: 1',
            ],
          },
          {
            title: `Stage 2: Level multiplicity wᵢ (nᵢ = ${nParticles}, gᵢ = ${gStates})`,
            detail: 'Compute each quantum statistical rule inside the level.',
            ladderLines: [
              `Case (i) MB:  w_i = g_i^(n_i) = ${gStates}^${nParticles} = ${wMB},   W_MB = N! ∏ (g_i^{n_i} / n_i!)`,
              `Case (ii) BE: w_i = (n_i + g_i − 1)! / [n_i!(g_i − 1)!] = ${nParticles + gStates - 1}C${nParticles} = ${wBE}`,
              `Case (iii) FD: w_i = g_i! / [n_i!(g_i − n_i)!] = ${gStates}C${nParticles} = ${wFD}`,
            ],
          },
        ],
        finalAnswer: `w_MB = ${wMB},  w_BE = ${wBE},  w_FD = ${wFD}.`,
      };
    },
  },

  // 16.4 Random Variables & Distributions
  {
    id: 'ex-16-4-urn-balls',
    topicId: '16.4',
    sourceRef: 'Riley & Hobson §16.4.1 (7 Red, 3 White Balls)',
    title: 'Bag of Red & White Balls Drawn Without Replacement (§16.4.1)',
    difficulty: 'Core',
    animationType: 'urn-draw',
    defaultParams: { red: 7, white: 3, draw: 3 },
    randomizeParams: () => {
      const red = randInt(4, 8);
      const white = randInt(2, 6);
      const draw = randChoice([3, 4]);
      return { red, white, draw };
    },
    buildInstance: ({ red, white, draw }) => {
      const total = red + white;
      const ladderRows: string[] = [];
      let sumCheck = 0;
      const probs: number[] = [];

      for (let x = 0; x <= draw; x++) {
        const wNeeded = draw - x;
        if (x <= red && wNeeded <= white) {
          // Sequential conditional draw fractions: draw whites then reds (order accounted for by permutations nCr(draw, x))
          const seqFracs: string[] = [];
          let remTot = total;
          let numProd = 1;
          let denProd = 1;
          for (let wi = 0; wi < wNeeded; wi++) {
            const wLeft = white - wi;
            seqFracs.push(`${wLeft}/${remTot}`);
            numProd *= wLeft;
            denProd *= remTot;
            remTot--;
          }
          for (let ri = 0; ri < x; ri++) {
            const rLeft = red - ri;
            seqFracs.push(`${rLeft}/${remTot}`);
            numProd *= rLeft;
            denProd *= remTot;
            remTot--;
          }
          const mult = nCr(draw, x);
          const totalNum = numProd * mult;
          const exact = frac(totalNum, denProd);
          const p = totalNum / denProd;
          probs.push(p);
          sumCheck += p;
          const multNote = mult > 1 ? ` × ${mult}` : '';
          const orderNote =
            mult > 1
              ? x === 1 && draw === 3
                ? '   [3 orders: WWR, WRW, RWW]'
                : x === 2 && draw === 3
                  ? '   [3 orders: WRR, RWR, RRW]'
                  : `   [${draw}C${x} = ${mult} arrangements]`
              : '';
          ladderRows.push(
            `Pr(X = ${x}) = f(${x}) = ${seqFracs.join(' × ')}${multNote} = ${exact} (${p.toFixed(4)})${orderNote}`
          );
        } else {
          probs.push(0);
          ladderRows.push(`Pr(X = ${x}) = f(${x}) = 0   (insufficient balls)`);
        }
      }

      const pTarget = probs[Math.min(2, draw)] ?? probs[1];
      return {
        problem: `A bag contains ${red} red balls and ${white} white balls. ${draw} balls are drawn at random and not replaced. Find the probability function f(x) for X = number of red balls drawn.`,
        hint: 'Follow Riley & Hobson §16.4.1: multiply the sequential draw fractions without replacement for one ordering (e.g. WWR), then multiply by the number of possible orderings (e.g. × 3 for WWR, WRW, RWW).',
        checkPrompt: 'Enter Pr(X = 2) = f(2) as a decimal:',
        expectedNumeric: pTarget,
        tolerance: 0.01,
        unitOrFormat: `f(2) = ${pTarget.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Multiply sequential draw fractions and arrangement factors',
            detail: `Draw ${draw} balls step-by-step from ${total} total balls (${red} red, ${white} white), decreasing the denominator by 1 on each draw.`,
            ladderLines: ladderRows,
          },
          {
            title: 'Check normalization ∑ f(i) = 1',
            detail: 'Sum the probabilities across every possible number of red balls.',
            ladderLines: [
              `∑_{i=0}^{${draw}} f(i) = ${probs.map((p) => p.toFixed(4)).join(' + ')} = ${sumCheck.toFixed(4)} = 1`,
            ],
          },
        ],
        finalAnswer: `∑ f(x) = 1; in particular f(2) = ${pTarget.toFixed(4)}.`,
      };
    },
  },
  {
    id: 'ex-16-4-exp-pdf',
    topicId: '16.4',
    sourceRef: 'Riley & Hobson §16.4.2 (Continuous Exponential PDF)',
    title: 'Continuous Exponential PDF: Normalization & Interval Probability',
    difficulty: 'Core',
    animationType: 'exp-area',
    defaultParams: { k: 1, a: 1, b: 2 },
    randomizeParams: () => {
      const k = randChoice([1, 2, 3, 4]);
      const a = randChoice([0.5, 1, 1.5]);
      const b = a + randChoice([1, 1.5, 2]);
      return { k, a, b };
    },
    buildInstance: ({ k, a, b }) => {
      const prob = Math.exp(-k * a) - Math.exp(-k * b);
      return {
        problem: `A random variable X has a PDF f(x) given by A exp(−${k === 1 ? '' : k}x) in the interval 0 < x < ∞ and zero elsewhere. Find the value of the constant A and hence calculate Pr(${a} < X ≤ ${b}).`,
        hint: 'Set ∫₀^∞ A e^(−kx) dx = 1 to evaluate A, then evaluate ∫_a^b f(x) dx.',
        checkPrompt: `Enter Pr(${a} < X ≤ ${b}) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.01,
        unitOrFormat: `${prob.toFixed(2)} (${prob.toFixed(4)})`,
        ladderSteps: [
          {
            title: 'Require ∫₀^∞ f(x) dx = 1 to determine A',
            detail: 'Evaluate the improper integral directly.',
            ladderLines: [
              `∫₀^∞ A e^(−${k}x) dx = [ −(A/${k}) e^(−${k}x) ]₀^∞ = A/${k}`,
              `Setting A/${k} = 1   ⇒   A = ${k}`,
            ],
          },
          {
            title: 'Compute Pr(a < X ≤ b) using (16.42)',
            detail: 'Integrate f(x) from a to b.',
            ladderLines: [
              `Pr(${a} < X ≤ ${b}) = ∫_{${a}}^{${b}} f(x) dx = ∫_{${a}}^{${b}} ${k === 1 ? '' : k}e^(−${k}x) dx`,
              `                 = −e^(−${k * b}) − (−e^(−${k * a}))`,
              `                 = ${(-Math.exp(-k * b)).toFixed(4)} − (${(-Math.exp(-k * a)).toFixed(4)}) = ${prob.toFixed(4)}   (≈ ${prob.toFixed(2)})`,
            ],
          },
        ],
        finalAnswer: `A = ${k}, and Pr(${a} < X ≤ ${b}) = ${prob.toFixed(2)} (exact ${prob.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-4-indep-xy',
    topicId: '16.4',
    sourceRef: 'Riley & Hobson §16.4.3 (Independent Continuous RVs)',
    title: 'Independent Exponential RVs: Joint Probability Calculation',
    difficulty: 'Core',
    animationType: 'exp-area',
    defaultParams: { a: 1, b: 2, xLo: 1, xHi: 2, yLo: 0, yHi: 1 },
    randomizeParams: () => ({
      a: randChoice([1, 2]),
      b: randChoice([2, 3]),
      xLo: randChoice([0.5, 1]),
      xHi: randChoice([2, 3]),
      yLo: 0,
      yHi: randChoice([0.5, 1, 1.5]),
    }),
    buildInstance: ({ a, b, xLo, xHi, yLo, yHi }) => {
      const px = Math.exp(-a * xLo) - Math.exp(-a * xHi);
      const py = Math.exp(-b * yLo) - Math.exp(-b * yHi);
      const joint = px * py;
      return {
        problem: `The independent random variables X and Y have the PDFs g(x) = ${a === 1 ? '' : a}e^(−${a}x) and h(y) = ${b}e^(−${b}y) respectively on (0, ∞). Calculate the probability that ${xLo} < X ≤ ${xHi} and ${yLo} < Y ≤ ${yHi}.`,
        hint: 'Since X and Y are independent, their joint PDF is f(x, y) = g(x)h(y), so the double integral factors into ∫ g(x)dx × ∫ h(y)dy.',
        checkPrompt: 'Enter Pr(xLo < X ≤ xHi, yLo < Y ≤ yHi) as a decimal:',
        expectedNumeric: joint,
        tolerance: 0.01,
        unitOrFormat: `${joint.toFixed(2)} (${joint.toFixed(4)})`,
        ladderSteps: [
          {
            title: 'Factor joint PDF as f(x, y) = g(x) h(y)',
            detail: 'Independence separates the x and y integrals cleanly.',
            ladderLines: [
              `Pr(${xLo} < X ≤ ${xHi}, ${yLo} < Y ≤ ${yHi}) = (∫_{${xLo}}^{${xHi}} g(x) dx) (∫_{${yLo}}^{${yHi}} h(y) dy)`,
              `                              = (∫_{${xLo}}^{${xHi}} ${a === 1 ? '' : a}e^(−${a}x) dx) (∫_{${yLo}}^{${yHi}} ${b}e^(−${b}y) dy)`,
            ],
          },
          {
            title: 'Evaluate antiderivatives and multiply',
            detail: 'Compute [−e^(−ax)] and [−e^(−by)].',
            ladderLines: [
              `= [ −e^(−${a}x) ]_{${xLo}}^{${xHi}} × [ −e^(−${b}y) ]_{${yLo}}^{${yHi}}`,
              `= ${px.toFixed(2)} × ${py.toFixed(2)} = ${joint.toFixed(2)}   (more precisely ${joint.toFixed(4)})`,
            ],
          },
        ],
        finalAnswer: `Pr(${xLo} < X ≤ ${xHi}, ${yLo} < Y ≤ ${yHi}) = ${joint.toFixed(2)} (exact ${joint.toFixed(4)}).`,
      };
    },
  },

  // 16.5 Properties of Distributions
  {
    id: 'ex-16-5-hydrogen-1s',
    topicId: '16.5',
    sourceRef: 'Riley & Hobson §16.5.1–16.5.3 (Hydrogen 1s Orbital)',
    title: 'Hydrogen 1s Electron Radial PDF: Normalization, Mean, Mode & Direct Variance',
    difficulty: 'Exam Challenge',
    animationType: 'radial-1s',
    defaultParams: { Z: 1 },
    randomizeParams: () => ({ Z: randChoice([1, 2, 3]) }),
    buildInstance: ({ Z }) => {
      const c = 2 * Z; // decay constant in units of 1/a0
      const a0Label = Z === 1 ? 'a₀' : `(a₀/${Z})`;
      const rMode = 1 / Z;
      const rMean = 1.5 / Z;
      const varR = 0.75 / (Z * Z);
      const sigma = Math.sqrt(3) / (2 * Z);
      const coeff4 = 4 * Math.pow(Z, 3);
      return {
        problem: `For a hydrogenic 1s electron (Z = ${Z}), ψ = A exp(−${Z === 1 ? '' : Z}r/a₀), and probability in dV is ψ*ψ dV with spherical shell dV = 4πr² dr. (i) Find A and E[R] = ⟨r⟩ (§16.5.1), (ii) find the mode r_mode (§16.5.2), and (iii) evaluate V[R] directly from ∫₀^∞ (r − μ)² f(r) dr and find σ (§16.5.3).`,
        hint: 'Follow Riley & Hobson §16.5: first normalize 4πA² ∫ r² e^(−2Zr/a₀) dr = 1 by parts, differentiate f(r) for mode, and expand (r − μ)² in (16.48) term-by-term by parts rather than using a shortcut.',
        checkPrompt: 'Enter σ / a₀ as a decimal:',
        expectedNumeric: sigma,
        tolerance: 0.015,
        unitOrFormat: `√3/${2 * Z} a₀ = ${sigma.toFixed(4)} a₀`,
        ladderSteps: [
          {
            title: 'Part (i): Spherical shell PDF f(r), normalization A, and mean E[R] (§16.5.1)',
            detail: 'Integrate A² e^(−2Zr/a₀) 4πr² dr = 1 by parts.',
            ladderLines: [
              `Pr(r < R ≤ r + dr) = f(r) dr = 4πr² A² e^(−${c}r/a₀) dr`,
              `∫₀^∞ A² e^(−${c}r/a₀) 4πr² dr = 1  ⇒  A = 1 / √(π ${a0Label}³)  ⇒  f(r) = (${coeff4} r² / a₀³) e^(−${c}r/a₀)`,
              `E[R] = (${coeff4}/a₀³) ∫₀^∞ r³ e^(−${c}r/a₀) dr = (${coeff4}/a₀³)(${3 / (8 * Math.pow(Z, 4))} a₀⁴) = ${Z === 1 ? '3a₀/2' : `3a₀/${2 * Z}`} (${rMean.toFixed(4)} a₀)`,
            ],
          },
          {
            title: 'Part (ii): Find the Mode by setting df/dr = 0 (§16.5.2)',
            detail: 'Differentiate f(r) directly and inspect boundary values r = 0 and r = ∞.',
            ladderLines: [
              `df/dr = (${2 * coeff4}r / a₀³)(1 − ${Z === 1 ? 'r/a₀' : `${Z}r/a₀`}) e^(−${c}r/a₀) = 0`,
              `Zeros occur at r = 0, r = ${Z === 1 ? 'a₀' : `a₀/${Z}`}, and r = ∞`,
              `Since f(0) = f(∞) = 0 and f(${Z === 1 ? 'a₀' : `a₀/${Z}`}) > 0  ⇒  r_mode = ${rMode.toFixed(4)} a₀`,
            ],
          },
          {
            title: 'Part (iii): Integrate V[R] directly from definition (16.48) (§16.5.3)',
            detail: 'Expand (r − μ)² inside f(r) and integrate each term by parts just as Riley & Hobson does.',
            ladderLines: [
              `V[R] = ∫₀^∞ (r − μ)² (${coeff4}r² / a₀³) e^(−${c}r/a₀) dr`,
              `     = (${coeff4}/a₀³) ∫₀^∞ (r⁴ − 2r³μ + r²μ²) e^(−${c}r/a₀) dr`,
              `     = ${Z === 1 ? '3a₀² − 3μa₀ + μ²' : `${3 / (Z * Z)}a₀² − ${3 / Z}μa₀ + μ²`}   [with μ = ${rMean.toFixed(4)}a₀]`,
              `     = ${Z === 1 ? '3a₀² / 4' : `${varR.toFixed(4)} a₀²`}   ⇒   σ = ${Z === 1 ? '√3 a₀ / 2' : `${sigma.toFixed(4)} a₀`}`,
            ],
          },
        ],
        finalAnswer: `r_mode = ${rMode.toFixed(3)} a₀, ⟨r⟩ = ${rMean.toFixed(3)} a₀, σ = ${sigma.toFixed(4)} a₀.`,
      };
    },
  },

  // 16.6 Functions of Random Variables
  {
    id: 'ex-16-6-lighthouse',
    topicId: '16.6',
    sourceRef: 'Riley & Hobson §16.6.1 (Rotating Lighthouse Cauchy PDF)',
    title: 'Lighthouse Beam Along a Straight Coastline (Cauchy PDF)',
    difficulty: 'Intermediate',
    animationType: 'lighthouse-beam',
    defaultParams: { L: 2, yMax: 2 },
    randomizeParams: () => ({
      L: randChoice([1, 2, 3, 5]),
      yMax: randChoice([1, 2, 3, 4]),
    }),
    buildInstance: ({ L, yMax }) => {
      const probBand = (2 / Math.PI) * Math.atan(yMax / L);
      return {
        problem: `A lighthouse sits at distance L = ${L} km from a straight coastline opposite point O and sends a rotating beam at constant angular velocity (θ uniform on (−π/2, π/2)). Find the PDF g(y) of illuminated distance y = L tan θ along the coast, and evaluate Pr(−${yMax} ≤ Y ≤ ${yMax}).`,
        hint: 'Follow Riley & Hobson §16.6.1: invert θ = tan⁻¹(y/L), compute dy/dθ = L sec²θ = L[1 + (y/L)²], and substitute into g(y) = (1/π)|dθ/dy|.',
        checkPrompt: `Enter Pr(−${yMax} ≤ Y ≤ ${yMax}) as a decimal:`,
        expectedNumeric: probBand,
        tolerance: 0.015,
        unitOrFormat: `g(y) = 1/(π·${L}[1 + (y/${L})²]); Pr = ${probBand.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Establish the uniform PDF of θ and invert y = L tan θ',
            detail: 'Beam rotates at constant angular velocity over (−π/2, π/2).',
            ladderLines: [
              `f(θ) = 1/π   on (−π/2, π/2)`,
              `y = ${L} tan θ   has single-valued inverse θ = tan⁻¹(y / ${L})`,
            ],
          },
          {
            title: 'Differentiate dy/dθ = L sec²θ and apply (16.52)',
            detail: 'Use 1 + tan²θ = sec²θ and substitute tan θ = y/L.',
            ladderLines: [
              `dy/dθ = ${L} sec²θ = ${L}(1 + tan²θ) = ${L}[ 1 + (y/${L})² ]`,
              `g(y) = f(θ(y)) |dθ/dy| = (1/π) |dθ/dy|`,
              `     = 1 / ( π · ${L} [ 1 + (y/${L})² ] )   for −∞ < y < ∞   (Cauchy distribution)`,
            ],
          },
          {
            title: `Compute interval probability Pr(−${yMax} ≤ Y ≤ ${yMax})`,
            detail: 'Integrate g(y) from −yMax to yMax using arctan.',
            ladderLines: [
              `Pr(−${yMax} ≤ Y ≤ ${yMax}) = ∫_{−${yMax}}^{${yMax}} 1 / (π·${L}[1 + (y/${L})²]) dy`,
              `                       = (2/π) tan⁻¹(${yMax}/${L}) = ${probBand.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `g(y) = 1 / (π·${L}[1 + (y/${L})²]); Pr(|Y| ≤ ${yMax}) = ${probBand.toFixed(4)}.`,
      };
    },
  },
  {
    id: 'ex-16-6-sum-prod',
    topicId: '16.6',
    sourceRef: 'Riley & Hobson §16.6.2 (Convolution & Product PDFs)',
    title: 'PDFs of Sums Z = X + Y and Products W = XY via Infinitesimal Strips',
    difficulty: 'Exam Challenge',
    animationType: 'strip-calculus',
    defaultParams: { a: 1, z: 1.5 },
    randomizeParams: () => ({
      a: randChoice([1, 2, 3]),
      z: randChoice([1, 1.5, 2, 2.5]),
    }),
    buildInstance: ({ a, z }) => {
      const pz = a * a * z * Math.exp(-a * z);
      return {
        problem: `Let X and Y be independent continuous RVs with PDFs g(x) and h(y). Following Riley & Hobson §16.6.2, first derive the general formulas for the PDFs p(z) of Z = X + Y and q(w) of W = XY using infinitesimal strips dS in the xy-plane; then specialize to g(x) = ${a}e^(−${a}x), h(y) = ${a}e^(−${a}y) on (0, ∞) to evaluate p(${z}).`,
        hint: 'Write p(z) dz = ∫_{-∞}^∞ dx g(x) ∫_{z−x}^{z+dz−x} dy h(y) and q(w) dw = ∫_{-∞}^∞ dx g(x) ∫_{w/|x|}^{(w+dw)/|x|} dy h(y).',
        checkPrompt: `Enter p(${z}) = f_Z(${z}) as a decimal:`,
        expectedNumeric: pz,
        tolerance: 0.015,
        unitOrFormat: `${pz.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Textbook Derivation (i): Sum Z = X + Y via strip z < X + Y ≤ z + dz',
            detail: 'For fixed x, y ranges over the infinitesimal strip from z − x to z + dz − x.',
            ladderLines: [
              'f(x, y) = g(x) h(y)',
              'p(z) dz = ∫_{−∞}^∞ dx g(x) ∫_{z−x}^{z+dz−x} dy h(y)',
              '        = [ ∫_{−∞}^∞ g(x) h(z − x) dx ] dz   ⇒   p(z) = (g ∗ h)(z)',
            ],
          },
          {
            title: 'Textbook Derivation (ii): Product W = XY via strip w < XY ≤ w + dw',
            detail: 'Notice the width in y for fixed x is dw / |x|, yielding the |x|⁻¹ Jacobian factor.',
            ladderLines: [
              'q(w) dw = ∫_{−∞}^∞ dx g(x) ∫_{w/|x|}^{(w+dw)/|x|} dy h(y)',
              '        = [ ∫_{−∞}^∞ g(x) h(w / x) · (1 / |x|) dx ] dw',
            ],
          },
          {
            title: `Apply convolution result to g(x) = ${a}e^(−${a}x), h(y) = ${a}e^(−${a}y) at z = ${z}`,
            detail: 'Since x > 0 and z − x > 0, integration runs from x = 0 to x = z.',
            ladderLines: [
              `p(z) = ∫₀^z (${a}e^(−${a}x))(${a}e^(−${a}(z−x))) dx = ${a * a}z e^(−${a}z)`,
              `p(${z}) = ${a * a} × ${z} × e^(−${(a * z).toFixed(2)}) = ${pz.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `p(z) = ∫ g(x)h(z−x)dx; q(w) = ∫ [g(x)h(w/x)/|x|]dx; for Exp(${a}), p(${z}) = ${pz.toFixed(4)}.`,
      };
    },
  },

  // 16.7 Generating Functions
  {
    id: 'ex-16-7-geom-pgf',
    topicId: '16.7',
    sourceRef: 'Riley & Hobson §16.7.1 (Geometric Waiting PGF)',
    title: 'PGF Derivation of Mean & Variance for Trials to First Success',
    difficulty: 'Intermediate',
    animationType: 'gen-func',
    defaultParams: { pPct: 25 },
    randomizeParams: () => ({ pPct: randChoice([20, 25, 40, 50]) }),
    buildInstance: ({ pPct }) => {
      const p = pPct / 100;
      const q = 1 - p;
      const mean = 1 / p;
      const variance = q / (p * p);
      return {
        problem: `A random variable X is the number of trials needed to obtain a first success when each trial has probability p = ${p.toFixed(2)} (and failure probability q = 1 − p = ${q.toFixed(2)}). Derive its PGF Π_X(t) = Σ_{n=1}^∞ q^{n−1} p tⁿ and find E[X] and V[X].`,
        hint: 'Factor out p/q to sum the geometric series (qt)ⁿ from n = 1 to ∞ as qt/(1 − qt), then evaluate Π′(1) and Π″(1).',
        checkPrompt: 'Enter the variance V[X] as a decimal:',
        expectedNumeric: variance,
        tolerance: 0.05,
        unitOrFormat: `${variance.toFixed(2)}`,
        ladderSteps: [
          {
            title: 'Sum the geometric series to find Π_X(t)',
            detail: 'Rewrite q^{n−1} p tⁿ = (p/q)(qt)ⁿ and apply Σ_{n=1}^∞ rⁿ = r/(1 − r).',
            ladderLines: [
              `Π_X(t) = Σ_{n=1}^∞ q^(n−1) p tⁿ`,
              `       = (p/q) Σ_{n=1}^∞ (qt)ⁿ = (p/q) × [ qt / (1 − qt) ]`,
              `       = pt / (1 − qt)   (check: Π_X(1) = p/(1 − q) = p/p = 1)`,
            ],
          },
          {
            title: 'Differentiate once and twice with respect to t',
            detail: 'Evaluate at t = 1 using 1 − q = p.',
            ladderLines: [
              `Π′_X(t) = p / (1 − qt)²   ⇒   Π′_X(1) = p / p² = 1/p`,
              `Π″_X(t) = 2pq / (1 − qt)³ ⇒   Π″_X(1) = 2pq / p³ = 2q / p²`,
            ],
          },
          {
            title: 'Obtain E[X] and V[X] from (16.63) and (16.65)',
            detail: 'Substitute numerical values p and q.',
            ladderLines: [
              `E[X] = Π′_X(1) = 1/p = 1/${p.toFixed(2)} = ${mean.toFixed(2)}`,
              `V[X] = Π″_X(1) + Π′_X(1) − [Π′_X(1)]²`,
              `     = 2q/p² + 1/p − 1/p² = (2q + p − 1)/p² = q/p² = ${variance.toFixed(2)}`,
            ],
          },
        ],
        finalAnswer: `Π_X(t) = pt/(1 − qt),  E[X] = ${mean.toFixed(2)},  V[X] = ${variance.toFixed(2)}.`,
      };
    },
  },
  {
    id: 'ex-16-7-clutch-eggs',
    topicId: '16.7',
    sourceRef: 'Riley & Hobson §16.7.1 (Clutch of Eggs Compound PGF)',
    title: 'Compound PGF: Random-Size Poisson Clutch of Hatching Eggs',
    difficulty: 'Exam Challenge',
    animationType: 'gen-func',
    defaultParams: { lam: 6, pPct: 75 },
    randomizeParams: () => ({
      lam: randChoice([4, 6, 8, 10]),
      pPct: randChoice([50, 75, 80]),
    }),
    buildInstance: ({ lam, pPct }) => {
      const p = pPct / 100;
      const q = 1 - p;
      const lamEff = lam * p;
      return {
        problem: `The number of eggs N in a clutch is Poisson distributed with mean λ = ${lam}, and each egg hatches independently with probability p = ${p.toFixed(2)}. Using (16.61) Π_X(t) = (1 − p) + pt and (16.62) χ_N(t) = e^(−λ) e^(λt), show that the number of chicks S is Poisson with mean λp, and find E[S].`,
        hint: 'Follow Riley & Hobson §16.7.1: substitute Π_X(t) = (1 − p) + pt into χ_N(t) = exp(−λ) exp(λt) and factor out exp(−λp) exp(λpt).',
        checkPrompt: 'Enter the mean number of hatching chicks E[S] = λp:',
        expectedNumeric: lamEff,
        tolerance: 0.05,
        unitOrFormat: `${lamEff.toFixed(2)} chicks`,
        ladderSteps: [
          {
            title: 'Write PGFs χ_N(t) from (16.62) and Π_X(t) from (16.61)',
            detail: 'Single egg yields Xᵢ = 1 (hatches, prob p) or Xᵢ = 0 (does not, prob 1 − p).',
            ladderLines: [
              `Π_X(t) = (1 − p) + pt = ${q.toFixed(2)} + ${p.toFixed(2)}t`,
              `χ_N(t) = e^(−λ) e^(λt) = e^(−${lam}) e^(${lam}t)`,
            ],
          },
          {
            title: 'Substitute into (16.73): Π_S(t) = χ_N(Π_X(t))',
            detail: 'Expand the exponent and split λ(1 − p) + λpt = λ − λp + λpt.',
            ladderLines: [
              `Π_S(t) = exp(−${lam}) exp[ ${lam} Π_X(t) ]`,
              `       = exp(−${lam}) exp{ ${lam}[ (${q.toFixed(2)}) + ${p.toFixed(2)}t ] }`,
              `       = exp(−${lam}) exp(${lam} − ${lamEff.toFixed(2)} + ${lamEff.toFixed(2)}t)`,
              `       = exp(−${lamEff.toFixed(2)}) exp(${lamEff.toFixed(2)}t)`,
            ],
          },
          {
            title: 'Identify Po(λp) and compute E[S]',
            detail: 'This matches (16.62) for a Poisson distribution with mean λp.',
            ladderLines: [
              `S ∼ Po(λp) = Po(${lamEff.toFixed(2)})`,
              `E[S] = λp = ${lam} × ${p.toFixed(2)} = ${lamEff.toFixed(2)} chicks`,
            ],
          },
        ],
        finalAnswer: `Π_S(t) = exp(−${lamEff.toFixed(2)}) exp(${lamEff.toFixed(2)}t) ⇒ S ∼ Po(${lamEff.toFixed(2)}), E[S] = ${lamEff.toFixed(2)}.`,
      };
    },
  },
  {
    id: 'ex-16-7-gauss-mgf',
    topicId: '16.7',
    sourceRef: 'Riley & Hobson §16.7.2 (Gaussian MGF Moments)',
    title: 'Gaussian MGF Differentiation: Proving E[X] = μ and V[X] = σ²',
    difficulty: 'Core',
    animationType: 'gen-func',
    defaultParams: { mu: 5, sigma: 3 },
    randomizeParams: () => ({
      mu: randChoice([2, 5, 10]),
      sigma: randChoice([2, 3, 4]),
    }),
    buildInstance: ({ mu, sigma }) => {
      const s2 = sigma * sigma;
      const ex2 = s2 + mu * mu;
      return {
        problem: `The MGF for the Gaussian distribution is given by M_X(t) = exp(μt + ½σ²t²) with μ = ${mu} and σ = ${sigma}. Differentiate M_X(t) using (16.75) and (16.76) to evaluate E[X], E[X²], and V[X].`,
        hint: 'Compute M′_X(0) = E[X] and M″_X(0) = E[X²], then V[X] = M″_X(0) − [M′_X(0)]².',
        checkPrompt: 'Enter the second moment E[X²] = σ² + μ²:',
        expectedNumeric: ex2,
        tolerance: 0.1,
        unitOrFormat: `${ex2}`,
        ladderSteps: [
          {
            title: 'First derivative M′_X(t) via chain rule',
            detail: 'Evaluate at t = 0 to verify E[X] = μ.',
            ladderLines: [
              `M′_X(t) = (μ + σ²t) exp(μt + ½σ²t²)`,
              `E[X] = M′_X(0) = μ = ${mu}`,
            ],
          },
          {
            title: 'Second derivative M″_X(t) via product rule',
            detail: 'Evaluate at t = 0 and subtract [M′_X(0)]².',
            ladderLines: [
              `M″_X(t) = [ σ² + (μ + σ²t)² ] exp(μt + ½σ²t²)`,
              `E[X²] = M″_X(0) = σ² + μ² = ${s2} + ${mu * mu} = ${ex2}`,
              `V[X]  = M″_X(0) − [M′_X(0)]² = (σ² + μ²) − μ² = σ² = ${s2}`,
            ],
          },
        ],
        finalAnswer: `E[X] = ${mu}, E[X²] = ${ex2}, V[X] = ${s2}.`,
      };
    },
  },

  // 16.8 Important Discrete Distributions
  {
    id: 'ex-16-8-die-binomial',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.1 (Binomial Dice Rolls)',
    title: 'Binomial Rolls: Rolling a Six Exactly k Times',
    difficulty: 'Core',
    animationType: 'die-roll',
    defaultParams: { n: 5, k: 3 },
    randomizeParams: () => {
      const n = randInt(4, 7);
      const k = randInt(1, Math.min(4, n - 1));
      return { n, k };
    },
    buildInstance: ({ n, k }) => {
      const prob = binomialPmf(k, n, 1 / 6);
      const comb = nCr(n, k);
      return {
        problem: `If an unbiased single six-sided die is rolled n = ${n} times, what is the probability that a six is thrown exactly k = ${k} times?`,
        hint: 'Write out [n! / (k!(n − k)!)] (1/6)^k (5/6)^{n−k} explicitly as in equation (16.80).',
        checkPrompt: `Enter Pr(X = ${k}) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.005,
        unitOrFormat: `${prob.toFixed(3)} (${prob.toFixed(5)})`,
        ladderSteps: [
          {
            title: 'Set up Binomial formula (16.80)',
            detail: `n = ${n} trials, success p = 1/6, failure 1 − p = 5/6, X = number of sixes thrown.`,
            ladderLines: [
              `Pr(X = ${k}) = [ ${n}! / (${k}! (${n} − ${k})!) ] (1/6)^${k} (5/6)^(${n} − ${k})`,
              `           = ${comb} × (1/${Math.pow(6, k)}) × (${Math.pow(5, n - k)}/${Math.pow(6, n - k)})`,
              `           = ${frac(comb * Math.pow(5, n - k), Math.pow(6, n))} = ${prob.toFixed(5)}   (≈ ${prob.toFixed(3)})`,
            ],
          },
        ],
        finalAnswer: `Pr(X = ${k}) = ${prob.toFixed(3)} (exact ${prob.toFixed(5)}).`,
      };
    },
  },
  {
    id: 'ex-16-8-fete-multinomial',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.2 (Village Fete Multinomial)',
    title: 'Multinomial Drum Draw: 6 Tickets of 3 Equal Colors',
    difficulty: 'Intermediate',
    animationType: 'multinomial-draw',
    defaultParams: { prizeBig: 100, prizeSmall: 40 },
    randomizeParams: () => ({
      prizeBig: randChoice([80, 100, 120]),
      prizeSmall: randChoice([30, 40, 50]),
    }),
    buildInstance: ({ prizeBig, prizeSmall }) => {
      const p6 = 3 * (1 / 729);
      const p51 = 3 * 2 * (6 / 729);
      const p222 = 90 / 729;
      const expPayout = (1 / 243 + 4 / 81) * prizeBig + (10 / 81) * prizeSmall;
      return {
        problem: `At a village fete, patrons pay 10p to pick 6 tickets from a drum containing large equal numbers of red, blue, and green tickets (p = 1/3 each). If ≥ 5 match color a prize of ${prizeBig}p is won; a consolation award of ${prizeSmall}p is made for 2 of each color. Find the exact probabilities and expected return in pence.`,
        hint: 'Use multinomial distribution (16.83) with n = 6, k = 3, pᵢ = 1/3, and account carefully for color-assignment symmetry multipliers (3 and 3 × 2).',
        checkPrompt: 'Enter expected return E[W] in pence:',
        expectedNumeric: expPayout,
        tolerance: 0.25,
        unitOrFormat: `${expPayout.toFixed(2)}p`,
        ladderSteps: [
          {
            title: '(i) Six of the same color: symmetry factor 3',
            detail: 'Any of the 3 colors can be the chosen one.',
            ladderLines: [
              `Pr(6 same) = 3 × [6! / (6! 0! 0!)] (1/3)⁶ (1/3)⁰ (1/3)⁰ = 3/729 = 1/243 (${p6.toFixed(5)})`,
            ],
          },
          {
            title: '(ii) Five of one color and one of another: symmetry factor 3 × 2',
            detail: '3 choices for the color of the 5 matching tickets, then 2 choices for the single ticket color.',
            ladderLines: [
              `Pr(5 + 1) = 3 × 2 × [6! / (5! 1! 0!)] (1/3)⁵ (1/3)¹ (1/3)⁰ = 36/729 = 4/81 (${p51.toFixed(5)})`,
            ],
          },
          {
            title: '(iii) Two of each color & expected return',
            detail: 'All three counts equal 2, so symmetry multiplier is 1.',
            ladderLines: [
              `Pr(2, 2, 2) = [6! / (2! 2! 2!)] (1/3)² (1/3)² (1/3)² = 90/729 = 10/81 (${p222.toFixed(5)})`,
              `E[W]        = ${prizeBig}(1/243 + 4/81) + ${prizeSmall}(10/81) = ${expPayout.toFixed(2)}p`,
            ],
          },
        ],
        finalAnswer: `Pr(6)=1/243, Pr(5+1)=4/81, Pr(2,2,2)=10/81, expected return = ${expPayout.toFixed(2)}p.`,
      };
    },
  },
  {
    id: 'ex-16-8-lottery',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.4 (UK National Lottery)',
    title: 'Hypergeometric Sampling: Matching 0–6 Winning Lottery Numbers',
    difficulty: 'Intermediate',
    animationType: 'lottery-match',
    defaultParams: { N: 49, draw: 6, match: 3 },
    randomizeParams: () => ({
      N: randChoice([45, 49]),
      draw: 6,
      match: randChoice([2, 3, 4]),
    }),
    buildInstance: ({ N, draw, match }) => {
      const totalWays = nCr(N, draw);
      const rows = Array.from({ length: draw + 1 }, (_, x) => {
        const ways = nCr(draw, x) * nCr(N - draw, draw - x);
        const p = ways / totalWays;
        const oneIn = p > 0 ? Math.round(1 / p) : Infinity;
        const oddsStr =
          1 / p < 100
            ? `1 / ${(1 / p).toFixed(2)}`
            : `1 / ${oneIn.toLocaleString()}`;
        return `Pr(${x}) = (${draw}C${x} × ${N - draw}C${draw - x}) / ${N}C${draw} = ${oddsStr}  (${p.toFixed(5)})`;
      });
      const winWays = nCr(draw, match);
      const loseWays = nCr(N - draw, draw - match);
      const prob = (winWays * loseWays) / totalWays;
      return {
        problem: `In a National Lottery draw, a participant chooses ${draw} distinct numbers from 1 to ${N}, and ${draw} winning balls are drawn without replacement. Use (16.85) to compute the probabilities of predicting 0, 1, …, ${draw} winning numbers, highlighting x = ${match}.`,
        hint: 'Substitute N, M = 6, n = 6 into (⁶C_x · ^{N−6}C_{6−x}) / ^NC₆ and express odds as 1 / M.',
        checkPrompt: `Enter Pr(X = ${match}) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.002,
        unitOrFormat: `1/${(1 / prob).toFixed(1)} = ${prob.toFixed(5)}`,
        ladderSteps: [
          {
            title: 'Apply hypergeometric distribution (16.85)',
            detail: `Total ways = ${N}C${draw} = ${totalWays.toLocaleString()}. Evaluate every x = 0…${draw}.`,
            ladderLines: rows,
          },
          {
            title: `Check target match X = ${match} and normalization`,
            detail: 'Verify probabilities sum to 1 across all outcomes.',
            ladderLines: [
              `Pr(X = ${match}) = (${winWays} × ${loseWays.toLocaleString()}) / ${totalWays.toLocaleString()} = 1 / ${(1 / prob).toFixed(2)} = ${prob.toFixed(5)}`,
            ],
          },
        ],
        finalAnswer: `Pr(X = ${match}) = ${prob.toFixed(5)} (≈ 1 in ${(1 / prob).toFixed(1)}).`,
      };
    },
  },
  {
    id: 'ex-16-8-poisson-recurrence',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.5 (Poisson Recurrence Hourly E-mails)',
    title: 'Poisson Recurrence Relation: Hourly E-mail Probabilities',
    difficulty: 'Core',
    animationType: 'poisson-timeline',
    defaultParams: { lam1: 1.0, lam2: 1.0 },
    randomizeParams: () => {
      const rateHalfHour = randChoice([0.5, 1.0, 1.5]);
      return { lam1: rateHalfHour, lam2: rateHalfHour };
    },
    buildInstance: ({ lam1, lam2 }) => {
      const lam = +(lam1 + lam2).toFixed(2);
      const p = [0, 1, 2, 3, 4, 5].map((x) => poissonPmf(x, lam));
      return {
        problem: `A person receives on average ${(lam / 2).toFixed(1)} e-mail message(s) per half-hour interval randomly in time (so mean λ = ${lam} per hour). Using Poisson recurrence (16.91), find Pr(X = x) for x = 0, 1, 2, 3, 4, 5 messages in one hour.`,
        hint: 'Start from Pr(X = 0) = e^(−λ) and step upward via Pr(X = x + 1) = [λ / (x + 1)] Pr(X = x).',
        checkPrompt: 'Enter Pr(X = 3) as a decimal:',
        expectedNumeric: p[3],
        tolerance: 0.01,
        unitOrFormat: `${p[3].toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Identify hourly Poisson rate λ and compute Pr(0)',
            detail: `Mean rate per hour is 2 × ${(lam / 2).toFixed(1)} = ${lam}.`,
            ladderLines: [
              `X ∼ Po(${lam})  ⇒  Pr(X = x) = (${lam}^x / x!) e^(−${lam})`,
              `Pr(X = 0) = e^(−${lam}) = ${p[0].toFixed(3)}`,
            ],
          },
          {
            title: 'Apply recurrence (16.91): Pr(X = x + 1) = [λ / (x + 1)] Pr(X = x)',
            detail: 'Compute x = 1 through 5 step-by-step.',
            ladderLines: [
              `Pr(X = 1) = (${lam}/1) × ${p[0].toFixed(4)} = ${p[1].toFixed(3)}`,
              `Pr(X = 2) = (${lam}/2) × ${p[1].toFixed(4)} = ${p[2].toFixed(3)}`,
              `Pr(X = 3) = (${lam}/3) × ${p[2].toFixed(4)} = ${p[3].toFixed(3)}`,
              `Pr(X = 4) = (${lam}/4) × ${p[3].toFixed(4)} = ${p[4].toFixed(3)}`,
              `Pr(X = 5) = (${lam}/5) × ${p[4].toFixed(4)} = ${p[5].toFixed(3)}`,
            ],
          },
        ],
        finalAnswer: `Pr(0..5) = ${p.map((v) => v.toFixed(3)).join(', ')}.`,
      };
    },
  },
  {
    id: 'ex-16-8-bulbs-poisson',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.5 (Binomial → Poisson Bulbs)',
    title: 'Poisson Approximation to Binomial: Defective Light Bulbs',
    difficulty: 'Core',
    animationType: 'poisson-timeline',
    defaultParams: { n: 200, pPct: 0.5 },
    randomizeParams: () => ({
      n: randChoice([100, 200, 300, 400]),
      pPct: randChoice([0.5, 1.0]),
    }),
    buildInstance: ({ n, pPct }) => {
      const p = pPct / 100;
      const lam = n * p;
      const p0 = poissonPmf(0, lam);
      const p1 = poissonPmf(1, lam);
      const p2 = poissonPmf(2, lam);
      return {
        problem: `In a large batch of light bulbs, the probability that a bulb is defective is ${pPct}%. For a random sample of n = ${n} bulbs, use the Poisson approximation to find Pr(X = 0), Pr(X = 1), and Pr(X = 2).`,
        hint: 'Since n ≥ 50 and p ≤ 0.1, set λ = np and approximate X ∼ Bin(n, p) by Po(λ).',
        checkPrompt: 'Enter Pr(X = 2) as a decimal:',
        expectedNumeric: p2,
        tolerance: 0.01,
        unitOrFormat: `${p2.toFixed(2)} (${p2.toFixed(4)})`,
        ladderSteps: [
          {
            title: 'Identify exact Binomial parameters and Poisson mean λ = np',
            detail: 'Large n, small p justifies Poisson approximation.',
            ladderLines: [
              `X ∼ Bin(${n}, ${p.toFixed(3)})   ⇒   λ = np = ${n} × ${p.toFixed(3)} = ${lam.toFixed(1)}`,
              `Approximate as X ∼ Po(${lam.toFixed(1)}): Pr(X = x) ≈ e^(−${lam.toFixed(1)}) (${lam.toFixed(1)}^x / x!)`,
            ],
          },
          {
            title: 'Evaluate Pr(X = 0), Pr(X = 1), Pr(X = 2)',
            detail: 'Report to 2 decimal places (note exact Binomial agrees to 2 d.p.!).',
            ladderLines: [
              `Pr(X = 0) ≈ e^(−${lam.toFixed(1)}) = ${p0.toFixed(4)} (≈ ${p0.toFixed(2)})`,
              `Pr(X = 1) ≈ (${lam.toFixed(1)}/1) e^(−${lam.toFixed(1)}) = ${p1.toFixed(4)} (≈ ${p1.toFixed(2)})`,
              `Pr(X = 2) ≈ (${lam.toFixed(1)}²/2!) e^(−${lam.toFixed(1)}) = ${p2.toFixed(4)} (≈ ${p2.toFixed(2)})`,
            ],
          },
        ],
        finalAnswer: `Pr(0) ≈ ${p0.toFixed(2)}, Pr(1) ≈ ${p1.toFixed(2)}, Pr(2) ≈ ${p2.toFixed(2)}.`,
      };
    },
  },
  {
    id: 'ex-16-8-poisson-email',
    topicId: '16.8',
    sourceRef: 'Riley & Hobson §16.8.5 (Sum of Poisson Streams)',
    title: 'Combining Independent Poisson Streams (Internal + External E-mails)',
    difficulty: 'Core',
    animationType: 'poisson-timeline',
    defaultParams: { lam1: 0.4, lam2: 0.8 },
    randomizeParams: () => ({
      lam1: randChoice([0.4, 0.5, 0.8, 1.0]),
      lam2: randChoice([0.6, 0.8, 1.2, 1.5]),
    }),
    buildInstance: ({ lam1, lam2 }) => {
      const lam = +(lam1 + lam2).toFixed(2);
      const p0 = poissonPmf(0, lam);
      const p1 = poissonPmf(1, lam);
      const pGe2 = 1 - p0 - p1;
      return {
        problem: `Two types of e-mail arrive independently at random: external at rate λ₁ = ${lam1} per 2-min interval and internal at rate λ₂ = ${lam2} per 2-min interval. Calculate the probability of receiving two or more e-mails in any 2-minute interval.`,
        hint: 'Z = X + Y ∼ Po(λ₁ + λ₂), and Pr(Z ≥ 2) = 1 − Pr(Z < 2) = 1 − Pr(Z = 0) − Pr(Z = 1).',
        checkPrompt: 'Enter Pr(Z ≥ 2) as a decimal:',
        expectedNumeric: pGe2,
        tolerance: 0.01,
        unitOrFormat: `${pGe2.toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Combine rates for Z = X + Y ∼ Po(λ₁ + λ₂)',
            detail: 'From MGF M_Z(t) = M_X(t) M_Y(t), rates of independent Poisson sums add.',
            ladderLines: [
              `X ∼ Po(${lam1}),  Y ∼ Po(${lam2})  ⇒  Z = X + Y ∼ Po(${lam1} + ${lam2}) = Po(${lam})`,
            ],
          },
          {
            title: 'Subtract Pr(Z = 0) and Pr(Z = 1) from 1',
            detail: 'Evaluate e^(−λ) and λ e^(−λ).',
            ladderLines: [
              `Pr(Z = 0) = e^(−${lam}) = ${p0.toFixed(3)}`,
              `Pr(Z = 1) = e^(−${lam}) · ${lam} = ${p1.toFixed(3)}`,
              `Pr(Z ≥ 2) = 1 − ${p0.toFixed(3)} − ${p1.toFixed(3)} = ${pGe2.toFixed(3)}`,
            ],
          },
        ],
        finalAnswer: `Pr(Z ≥ 2) = ${pGe2.toFixed(3)}.`,
      };
    },
  },

  // 16.9 Important Continuous Distributions
  {
    id: 'ex-16-9-sigma-limits',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Table 16.3 Sigma Limits)',
    title: 'One-, Two-, and Three-Sigma Gaussian Probability Limits',
    difficulty: 'Core',
    animationType: 'gaussian-board',
    defaultParams: { nSigma: 1 },
    randomizeParams: () => ({ nSigma: randChoice([1, 2, 3]) }),
    buildInstance: ({ nSigma }) => {
      const phi = normalCdf(nSigma);
      const prob = 2 * phi - 1;
      return {
        problem: `If X ∼ N(μ, σ²), derive Pr(μ − nσ < X ≤ μ + nσ) in terms of Φ(n) and evaluate the 1σ, 2σ, and 3σ limits using Table 16.3, highlighting n = ${nSigma}.`,
        hint: 'Use (16.99): Φ(n) − Φ(−n) and symmetry Φ(−n) = 1 − Φ(n) so Pr = 2Φ(n) − 1.',
        checkPrompt: `Enter Pr(μ − ${nSigma}σ < X ≤ μ + ${nSigma}σ) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.005,
        unitOrFormat: `${prob.toFixed(4)} (${(prob * 100).toFixed(1)}%)`,
        ladderSteps: [
          {
            title: 'Standardize μ ± nσ in (16.99)',
            detail: 'Apply Φ(−n) = 1 − Φ(n).',
            ladderLines: [
              'Pr(μ − nσ < X ≤ μ + nσ) = Φ(n) − Φ(−n)',
              '                         = Φ(n) − [1 − Φ(n)] = 2Φ(n) − 1',
            ],
          },
          {
            title: 'Evaluate 1σ, 2σ, 3σ from Table 16.3',
            detail: 'Notice these limits are completely independent of μ and σ.',
            ladderLines: [
              '1σ: 2Φ(1) − 1 = 2(0.8413) − 1 = 0.6826 ≈ 68.3%',
              '2σ: 2Φ(2) − 1 = 2(0.9772) − 1 = 0.9544 ≈ 95.4%',
              '3σ: 2Φ(3) − 1 = 2(0.9987) − 1 = 0.9974 ≈ 99.7%',
              `Selected n = ${nSigma}: 2Φ(${nSigma}) − 1 = ${prob.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `1σ: 68.3%, 2σ: 95.4%, 3σ: 99.7% (selected n=${nSigma}: ${prob.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-9-sawmill',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Sawmill A & B Rejection)',
    title: 'Sawmill Board Rejection Rates & 3 : 1 Output Mixture',
    difficulty: 'Core',
    animationType: 'gaussian-board',
    defaultParams: { muA: 209.4, muB: 210.1, sigma: 5.0, minLen: 200 },
    randomizeParams: () => ({
      muA: randChoice([207.5, 208.5, 209.4]),
      muB: randChoice([210.1, 211.0, 212.0]),
      sigma: randChoice([4.0, 5.0, 6.0]),
      minLen: 200,
    }),
    buildInstance: ({ muA, muB, sigma, minLen }) => {
      const zA = (minLen - muA) / sigma;
      const zB = (minLen - muB) / sigma;
      const rejA = 1 - normalCdf(Math.abs(zA));
      const rejB = 1 - normalCdf(Math.abs(zB));
      const mix = 0.25 * (3 * rejA + rejB);
      return {
        problem: `Sawmill A produces boards with Gaussian length X ∼ N(${muA}, (${sigma})²) cm; accepted if > ${minLen} cm. Sawmill B produces Y ∼ N(${muB}, (${sigma})²) cm. Using Φ(−z) = 1 − Φ(z) and Table 16.3, find each sawmill's rejection fraction and the combined rejection fraction when sampled in the ratio 3 : 1.`,
        hint: 'Write Pr(X < 200) = Φ((200 − μ)/σ) = 1 − Φ((μ − 200)/σ) explicitly as in the textbook.',
        checkPrompt: 'Enter combined rejection fraction (e.g. 0.028):',
        expectedNumeric: mix,
        tolerance: 0.004,
        unitOrFormat: `${mix.toFixed(3)} (${(mix * 100).toFixed(1)}%)`,
        ladderSteps: [
          {
            title: 'Sawmill A: Standardize X < minLen via Φ(−z) = 1 − Φ(z)',
            detail: 'Evaluate Φ(|z_A|) and subtract from 1.',
            ladderLines: [
              `Pr(X < ${minLen}) = Φ((${minLen} − ${muA}) / ${sigma}) = Φ(${zA.toFixed(2)})`,
              `              = 1 − Φ(${Math.abs(zA).toFixed(2)}) = 1 − ${normalCdf(Math.abs(zA)).toFixed(4)} = ${rejA.toFixed(4)} (${(rejA * 100).toFixed(1)}%)`,
            ],
          },
          {
            title: 'Sawmill B: Standardize Y < minLen',
            detail: 'Evaluate Φ(|z_B|) and subtract from 1.',
            ladderLines: [
              `Pr(Y < ${minLen}) = Φ((${minLen} − ${muB}) / ${sigma}) = Φ(${zB.toFixed(2)})`,
              `              = 1 − Φ(${Math.abs(zB).toFixed(2)}) = 1 − ${normalCdf(Math.abs(zB)).toFixed(4)} = ${rejB.toFixed(4)} (${(rejB * 100).toFixed(1)}%)`,
            ],
          },
          {
            title: 'Combine A and B in 3 : 1 mixture ratio',
            detail: 'Calculate (1/4)(3 × Pr_A + 1 × Pr_B).',
            ladderLines: [
              `Combined = (1/4) (3 × ${rejA.toFixed(3)} + 1 × ${rejB.toFixed(3)})`,
              `         = ${mix.toFixed(3)} = ${(mix * 100).toFixed(1)}%`,
            ],
          },
        ],
        finalAnswer: `A: ${(rejA * 100).toFixed(1)}%, B: ${(rejB * 100).toFixed(1)}%, combined 3:1 = ${(mix * 100).toFixed(1)}%.`,
      };
    },
  },
  {
    id: 'ex-16-9-packet-inverse',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Cambridge UK–MA Packet)',
    title: 'Working Backwards: Finding Gaussian μ & σ from Two Tail Percentages',
    difficulty: 'Intermediate',
    animationType: 'gaussian-board',
    defaultParams: { upperMs: 200, lowerMs: 140, zUpper: 1.49, zLower: 1.88 },
    randomizeParams: () =>
      randChoice([
        { upperMs: 200, lowerMs: 140, zUpper: 1.49, zLower: 1.88 },
        { upperMs: 220, lowerMs: 150, zUpper: 1.64, zLower: 1.96 },
        { upperMs: 180, lowerMs: 120, zUpper: 1.28, zLower: 1.64 },
      ]),
    buildInstance: ({ upperMs, lowerMs, zUpper, zLower }) => {
      const phiUpper = +normalCdf(zUpper).toFixed(3);
      const phiLower = +normalCdf(zLower).toFixed(3);
      const tailHi = +(1 - phiUpper).toFixed(3);
      const tailLo = +(1 - phiLower).toFixed(3);
      const sigma = (upperMs - lowerMs) / (zUpper + zLower);
      const mu = upperMs - zUpper * sigma;
      return {
        problem: `Computer packet travel time X is Gaussian N(μ, σ²). Suppose ${(tailHi * 100).toFixed(1)}% take longer than ${upperMs} ms and ${(tailLo * 100).toFixed(1)}% take under ${lowerMs} ms. Using Table 16.3 (Φ(${zUpper}) = ${phiUpper.toFixed(3)}, Φ(${zLower}) = ${phiLower.toFixed(3)}), deduce μ and σ.`,
        hint: 'Follow Riley & Hobson §16.9.2: first turn Pr(X > upper) into Φ((upper−μ)/σ), then flip Pr(X < lower) via Φ(−z) = 1 − Φ(z) into Φ((μ−lower)/σ), forming equations (16.100) and (16.101).',
        checkPrompt: 'Enter the standard deviation σ (ms):',
        expectedNumeric: sigma,
        tolerance: 0.4,
        unitOrFormat: `${sigma.toFixed(1)} ms`,
        ladderSteps: [
          {
            title: 'Upper tail equation (16.100)',
            detail: 'Express Pr(X > upper) = 1 − Φ((upper − μ)/σ).',
            ladderLines: [
              `Pr(X > ${upperMs}) = 1 − Φ((${upperMs} − μ)/σ) = ${tailHi.toFixed(3)}`,
              `⇒ Φ((${upperMs} − μ)/σ) = 1 − ${tailHi.toFixed(3)} = ${phiUpper.toFixed(3)}`,
              `From Table 16.3:  (${upperMs} − μ)/σ = ${zUpper}   ⇒   ${upperMs} − μ = ${zUpper}σ   (16.100)`,
            ],
          },
          {
            title: 'Lower tail equation (16.101) via symmetry Φ(−z) = 1 − Φ(z)',
            detail: 'Negate the z-argument to read positive z from Table 16.3.',
            ladderLines: [
              `Pr(X < ${lowerMs}) = Φ((${lowerMs} − μ)/σ) = ${tailLo.toFixed(3)}`,
              `Using Φ(−z) = 1 − Φ(z):  Φ((μ − ${lowerMs})/σ) = 1 − ${tailLo.toFixed(3)} = ${phiLower.toFixed(3)}`,
              `From Table 16.3:  (μ − ${lowerMs})/σ = ${zLower}   ⇒   μ − ${lowerMs} = ${zLower}σ   (16.101)`,
            ],
          },
          {
            title: 'Solve simultaneous equations (16.100) & (16.101)',
            detail: 'Add both equations to eliminate μ, then substitute back.',
            ladderLines: [
              `(${upperMs} − μ) + (μ − ${lowerMs}) = (${zUpper} + ${zLower})σ`,
              `${upperMs - lowerMs} = ${(zUpper + zLower).toFixed(2)}σ   ⇒   σ = ${sigma.toFixed(1)} ms`,
              `μ = ${upperMs} − ${zUpper}(${sigma.toFixed(1)}) = ${mu.toFixed(1)} ms`,
            ],
          },
        ],
        finalAnswer: `μ = ${mu.toFixed(1)} ms,  σ = ${sigma.toFixed(1)} ms.`,
      };
    },
  },
  {
    id: 'ex-16-9-chips-gauss',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Binomial → Gaussian Chips)',
    title: 'Gaussian Approximation to Binomial with Continuity Correction',
    difficulty: 'Intermediate',
    animationType: 'gaussian-board',
    defaultParams: { n: 200, pPct: 10, cutoff: 15 },
    randomizeParams: () => {
      const n = randChoice([100, 150, 200, 250]);
      const pPct = randChoice([10, 15, 20]);
      const mu = (n * pPct) / 100;
      const cutoff = Math.round(mu - randChoice([3, 4, 5]));
      return { n, pPct, cutoff };
    },
    buildInstance: ({ n, pPct, cutoff }) => {
      const p = pPct / 100;
      const mu = n * p;
      const variance = mu * (1 - p);
      const sigma = Math.sqrt(variance);
      const corrected = cutoff + 0.5;
      const z = (corrected - mu) / sigma;
      const zRounded = +z.toFixed(2);
      const prob = normalCdf(Math.abs(zRounded));
      return {
        problem: `A manufacturer makes computer chips of which ${pPct}% are defective. For a random sample of ${n} chips, find the approximate probability that more than ${cutoff} are defective.`,
        hint: `Set X ∼ Bin(n, p) ≈ N(np, npq), form standard variable Z = (X − np)/√(npq), and evaluate Pr(X > ${cutoff + 0.5}).`,
        checkPrompt: `Enter Pr(X > ${cutoff}) as a decimal:`,
        expectedNumeric: 1 - normalCdf(z),
        tolerance: 0.02,
        unitOrFormat: `${(1 - normalCdf(z)).toFixed(2)} (${(1 - normalCdf(z)).toFixed(4)})`,
        ladderSteps: [
          {
            title: 'Approximate X ∼ Bin(n, p) with Gaussian N(np, npq)',
            detail: 'Compute mean E[X] = np and variance V[X] = np(1 − p).',
            ladderLines: [
              `X ∼ Bin(${n}, ${p})`,
              `E[X] = ${n} × ${p} = ${mu},   V[X] = ${n} × ${p} × ${(1 - p).toFixed(2)} = ${variance.toFixed(2)}`,
              `Approximate by X ∼ N(${mu}, ${variance.toFixed(2)}),   Z = (X − ${mu}) / √${variance.toFixed(2)}`,
            ],
          },
          {
            title: 'Apply continuity correction and Table 16.3 symmetry',
            detail: `Use X = ${corrected} to represent strictly greater than ${cutoff}.`,
            ladderLines: [
              `Pr(X > ${corrected}) = Pr( Z > (${corrected} − ${mu}) / √${variance.toFixed(2)} )`,
              `                   = Pr(Z > ${zRounded.toFixed(2)}) = Pr(Z < ${(-zRounded).toFixed(2)})`,
              `                   = ${prob.toFixed(4)} (≈ ${prob.toFixed(2)})`,
            ],
          },
        ],
        finalAnswer: `Pr(X > ${cutoff}) ≈ ${(1 - normalCdf(z)).toFixed(2)} (Table 16.3 gives ${prob.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-9-author-daily',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Poisson → Gaussian Author)',
    title: 'Gaussian Approximation to Poisson: Daily E-mail Messages',
    difficulty: 'Core',
    animationType: 'gaussian-board',
    defaultParams: { perHour: 1, cutoff: 24 },
    randomizeParams: () => {
      const perHour = randChoice([1, 1.5, 2]);
      const lam = perHour * 24;
      const cutoff = Math.round(lam + randChoice([0, 2, -2]));
      return { perHour, cutoff };
    },
    buildInstance: ({ perHour, cutoff }) => {
      const lam = perHour * 24;
      const corrected = cutoff - 0.5;
      const z = (corrected - lam) / Math.sqrt(lam);
      const prob = 1 - normalCdf(z);
      return {
        problem: `E-mail messages are received by an author at an average rate of ${perHour} per hour. Using the Gaussian approximation to the Poisson distribution with continuity correction, find the probability that in a 24-hour day the author receives ${cutoff} messages or more.`,
        hint: `Let X ∼ Po(${lam}). Approximate by N(${lam}, ${lam}) and use continuity correction X > ${cutoff} − 0.5 = ${corrected}.`,
        checkPrompt: `Enter Pr(X ≥ ${cutoff}) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.015,
        unitOrFormat: `${prob.toFixed(2)} (${prob.toFixed(4)})`,
        ladderSteps: [
          {
            title: 'Set Poisson mean λ > 10 and approximate by N(λ, λ)',
            detail: 'Both mean and variance of Po(λ) equal λ.',
            ladderLines: [
              `E[X] = ${perHour} × 24 = ${lam}  ⇒  X ∼ Po(${lam})`,
              `Since λ > 10, approximate by X ∼ N(${lam}, ${lam}),   Z = (X − ${lam}) / √${lam}`,
            ],
          },
          {
            title: 'Apply continuity correction X ≥ cutoff ⇒ X > cutoff − 0.5',
            detail: 'Look up z in Table 16.3.',
            ladderLines: [
              `Pr(X > ${corrected}) = Pr( Z > (${corrected} − ${lam}) / √${lam} ) = Pr(Z > ${z.toFixed(3)})`,
              `                   = ${prob.toFixed(4)} ≈ ${prob.toFixed(2)}`,
            ],
          },
        ],
        finalAnswer: `Pr(X ≥ ${cutoff}) ≈ ${prob.toFixed(2)} (${prob.toFixed(4)}).`,
      };
    },
  },
  {
    id: 'ex-16-9-executive-journey',
    topicId: '16.9',
    sourceRef: 'Riley & Hobson §16.9.2 (Executive Train + Bike)',
    title: 'Sum of Independent Gaussians: Executive Commute Time',
    difficulty: 'Core',
    animationType: 'gaussian-board',
    defaultParams: { muTrain: 52, sigmaTrain: 1.8, muBike: 8, sigmaBike: 2.6, limit: 65 },
    randomizeParams: () => ({
      muTrain: randChoice([48, 50, 52, 55]),
      sigmaTrain: randChoice([1.5, 1.8, 2.2]),
      muBike: randChoice([8, 10, 12]),
      sigmaBike: randChoice([2.0, 2.6, 3.0]),
      limit: randChoice([64, 65, 68]),
    }),
    buildInstance: ({ muTrain, sigmaTrain, muBike, sigmaBike, limit }) => {
      const muT = muTrain + muBike;
      const varT = sigmaTrain * sigmaTrain + sigmaBike * sigmaBike;
      const sigmaT = Math.sqrt(varT);
      const sTRound = +sigmaT.toFixed(2);
      const z = (limit - muT) / sTRound;
      const prob = 1 - normalCdf(z);
      return {
        problem: `An executive commutes home by train (X ∼ N(${muTrain}, (${sigmaTrain})²) min) followed independently by a bicycle ride (Y ∼ N(${muBike}, (${sigmaBike})²) min). Estimate the percentage of occasions on which total journey time exceeds ${limit} minutes.`,
        hint: 'Add means AND add variances: T = X + Y ∼ N(μ₁ + μ₂, σ₁² + σ₂²).',
        checkPrompt: `Enter Pr(T > ${limit}) as a decimal:`,
        expectedNumeric: prob,
        tolerance: 0.015,
        unitOrFormat: `${prob.toFixed(3)} (${(prob * 100).toFixed(1)}%)`,
        ladderSteps: [
          {
            title: 'Combine independent Gaussians T = X + Y ∼ N(μ_X + μ_Y, σ_X² + σ_Y²)',
            detail: 'From MGF M_T(t) = M_X(t)M_Y(t), variances add.',
            ladderLines: [
              `X ∼ N(${muTrain}, (${sigmaTrain})²),   Y ∼ N(${muBike}, (${sigmaBike})²)`,
              `T ∼ N(${muTrain} + ${muBike}, (${sigmaTrain})² + (${sigmaBike})²) = N(${muT}, (${sTRound})²)`,
            ],
          },
          {
            title: `Standardize Z = (T − ${muT}) / ${sTRound} and read Table 16.3`,
            detail: 'Compute upper tail 1 − Φ(z).',
            ladderLines: [
              `Pr(T > ${limit}) = Pr( Z > (${limit} − ${muT}) / ${sTRound} ) = Pr(Z > ${z.toFixed(2)})`,
              `               = 1 − ${normalCdf(z).toFixed(3)} = ${prob.toFixed(3)}   (${(prob * 100).toFixed(1)}% of occasions)`,
            ],
          },
        ],
        finalAnswer: `Pr(T > ${limit}) = ${prob.toFixed(3)} (${(prob * 100).toFixed(1)}% of occasions).`,
      };
    },
  },

  // 16.11 Joint Distributions
  {
    id: 'ex-16-11-buffon',
    topicId: '16.11',
    sourceRef: "Riley & Hobson §16.11.2 (Buffon's Needle)",
    title: "Buffon's Needle Problem (Bivariate Uniform Integration)",
    difficulty: 'Intermediate',
    animationType: 'buffon-needle',
    defaultParams: { l: 2, D: 4 },
    randomizeParams: () => {
      const D = randChoice([4, 5, 6]);
      const l = randInt(1, D - 1);
      return { l, D };
    },
    buildInstance: ({ l, D }) => {
      const prob = (2 * l) / (Math.PI * D);
      return {
        problem: `A flat table is ruled with parallel straight lines a distance D = ${D} cm apart, and a thin needle of length l = ${l} cm (l < D) is tossed onto the table at random. What is the probability that the needle will cross a line?`,
        hint: 'Angle θ ∼ U(0, π) and center distance x ∼ U(0, D/2) are independent: f(θ, x) = (1/π)(1/(D/2)) = 2/(πD). Crossing occurs if x < (l/2) sin θ.',
        checkPrompt: 'Enter the crossing probability as a decimal:',
        expectedNumeric: prob,
        tolerance: 0.01,
        unitOrFormat: `2l/(πD) = ${prob.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Form independent bivariate uniform PDF f(θ, x)',
            detail: 'θ ∈ [0, π] and distance to nearest line x ∈ [0, D/2] are independent.',
            ladderLines: [
              `f(θ, x) = (1 / π) × (1 / (D/2)) = 2 / (πD) = 2 / (${D}π)`,
            ],
          },
          {
            title: 'Integrate over crossing region 0 < x < (l/2) sin θ, 0 < θ < π',
            detail: 'Evaluate dx integral first, then dθ.',
            ladderLines: [
              `Pr(cross) = ∫₀^π [ ∫₀^{(l/2) sin θ} (2 / (πD)) dx ] dθ`,
              `          = (2 / (πD)) ∫₀^π (l/2) sin θ dθ`,
              `          = (l / (πD)) [ −cos θ ]₀^π = 2l / (πD)`,
              `          = (2 × ${l}) / (π × ${D}) = ${prob.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `Pr(cross) = 2l/(πD) = ${prob.toFixed(4)}.`,
      };
    },
  },

  // 16.12 Properties of Joint Distributions
  {
    id: 'ex-16-12-square-corr',
    topicId: '16.12',
    sourceRef: 'Riley & Hobson §16.12 (Problem 16.31 Joint PDF)',
    title: 'Joint PDF f(x,y) = A(x² + y²) on [0, a]²: Negative Correlation',
    difficulty: 'Exam Challenge',
    animationType: 'joint-heatmap',
    defaultParams: { a: 1 },
    randomizeParams: () => ({ a: randChoice([1, 2, 3]) }),
    buildInstance: ({ a }) => {
      const A = 3 / (2 * Math.pow(a, 4));
      const mu = (5 * a) / 8;
      const ex2 = (7 * a * a) / 15;
      const varX = (73 * a * a) / 960;
      const exy = (3 * a * a) / 8;
      const cov = -(a * a) / 64;
      const r = -15 / 73;
      return {
        problem: `Continuous RVs X and Y have joint PDF f(x, y) = A(x² + y²) on 0 ≤ x ≤ ${a}, 0 ≤ y ≤ ${a}. Find A, μ_X = μ_Y, Cov[X, Y], and correlation coefficient r.`,
        hint: 'Normalize ∫∫ f(x, y) dx dy = 1, then integrate x f(x,y), x² f(x,y), and xy f(x,y) over [0, a]².',
        checkPrompt: 'Enter the correlation coefficient r (negative decimal):',
        expectedNumeric: r,
        tolerance: 0.01,
        unitOrFormat: `−15/73 = ${r.toFixed(4)}`,
        ladderSteps: [
          {
            title: 'Normalize over [0, a] × [0, a]',
            detail: 'Integrate ∫₀^a ∫₀^a (x² + y²) dx dy = 2a⁴/3.',
            ladderLines: [
              `∫₀^${a} ∫₀^${a} A(x² + y²) dx dy = A(2·${a}⁴/3) = 1   ⇒   A = ${frac(3, 2 * Math.pow(a, 4))} = ${A.toFixed(4)}`,
            ],
          },
          {
            title: 'Compute E[X], E[X²], and σ_X²',
            detail: 'Integrate x(x² + y²) and x²(x² + y²) over [0, a]².',
            ladderLines: [
              `μ_X = A ∫₀^a ∫₀^a (x³ + xy²) dx dy = 5a/8 = ${mu.toFixed(4)}`,
              `E[X²] = A ∫₀^a ∫₀^a (x⁴ + x²y²) dx dy = 7a²/15 = ${ex2.toFixed(4)}`,
              `σ_X² = 7a²/15 − (5a/8)² = 73a²/960 = ${varX.toFixed(4)}`,
            ],
          },
          {
            title: 'Compute E[XY], Cov[X, Y], and r = Cov / (σ_X σ_Y)',
            detail: 'Scale factor a cancels out of r completely.',
            ladderLines: [
              `E[XY] = A ∫₀^a ∫₀^a (x³y + xy³) dx dy = 3a²/8 = ${exy.toFixed(4)}`,
              `Cov[X, Y] = E[XY] − μ_X μ_Y = 3a²/8 − 25a²/64 = −a²/64 = ${cov.toFixed(4)}`,
              `r = (−a²/64) / (73a²/960) = −15/73 = ${r.toFixed(4)}`,
            ],
          },
        ],
        finalAnswer: `A = ${A.toFixed(4)}, Cov[X,Y] = ${cov.toFixed(4)}, r = −15/73 ≈ ${r.toFixed(4)}.`,
      };
    },
  },
  {
    id: 'ex-16-12-biased-die-cov',
    topicId: '16.12',
    sourceRef: 'Riley & Hobson §16.12.3 (Biased Die Cov[X, X²])',
    title: 'Covariance & Correlation of Die Face X and Y = X² (Direct Definition)',
    difficulty: 'Exam Challenge',
    animationType: 'die-roll',
    defaultParams: { w1: 0.5, w6: 2 },
    randomizeParams: () => ({
      w1: randChoice([0.5, 1, 1.5]),
      w6: randChoice([2, 3, 4]),
    }),
    buildInstance: ({ w1, w6 }) => {
      const scale = w1 % 1 === 0 ? 1 : 2;
      const numW = [w1, 1, 1, 1, 1, w6].map((w) => Math.round(w * scale));
      const coeffSum = numW.reduce((a, b) => a + b, 0);
      const pFrac = frac(scale, coeffSum);
      const probs = numW.map((w) => w / coeffSum);

      const exNum = numW.reduce((s, w, i) => s + (i + 1) * w, 0); // 53
      const ex2Num = numW.reduce((s, w, i) => s + (i + 1) ** 2 * w, 0); // 253
      const ex3Num = numW.reduce((s, w, i) => s + (i + 1) ** 3 * w, 0); // 1313 -> 1313/2 * p = 101

      const muX = exNum / coeffSum;
      const muY = ex2Num / coeffSum; // E[X^2]
      const ex3 = ex3Num / coeffSum; // E[X^3]

      const varX = probs.reduce((s, p, i) => s + (i + 1 - muX) ** 2 * p, 0);
      // Direct variance definition of Y = X^2, matching Riley & Hobson p. 688:
      const yDeviations = [1, 2, 3, 4, 5, 6].map((x, i) => ({
        x,
        term: (x * x - muY) ** 2 * probs[i],
      }));
      const varY = yDeviations.reduce((s, t) => s + t.term, 0);
      const cov = ex3 - muX * muY;
      const corr = cov / Math.sqrt(varX * varY);

      return {
        problem: `For the biased die with probabilities ${w1 === 0.5 ? '½' : w1}p, p, p, p, p, ${w6}p of throwing 1, 2, 3, 4, 5, 6, let X be the number thrown and Y = X². Copy Riley & Hobson §16.12.3 step-by-step to compute Cov[X, Y], σ_Y² directly from Σ(x² − μ_Y)²f(x), and Corr[X, Y].`,
        hint: 'First compute E[X³] directly term-by-term to get Cov[X, X²] = E[X³] − E[X]E[X²], then evaluate σ_Y² directly from the variance sum Σ (xⱼ² − μ_Y)² f(xⱼ).',
        checkPrompt: 'Enter Corr[X, Y] as a decimal:',
        expectedNumeric: corr,
        tolerance: 0.01,
        unitOrFormat: `${corr.toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Recall normalization & moments from §16.2.1 & §16.5.4',
            detail: 'Substitute p, E[X], E[X²], V[X].',
            ladderLines: [
              `p = ${pFrac},   E[X] = ${frac(exNum, coeffSum)} (${muX.toFixed(4)}),   μ_Y = E[X²] = ${frac(ex2Num, coeffSum)} (${muY.toFixed(4)}),   V[X] = ${varX.toFixed(4)}`,
            ],
          },
          {
            title: 'Evaluate E[X³] term-by-term and find Cov[X, Y] = E[X³] − E[X]E[X²]',
            detail: 'Using (16.123) Cov[X, X²] = E[X · X²] − E[X]E[X²].',
            ladderLines: [
              `E[X³] = 1³×(${w1}p) + (2³ + 3³ + 4³ + 5³)p + 6³×(${w6}p)`,
              `      = ${frac(ex3Num, scale)}p = ${frac(ex3Num, coeffSum)} (${ex3.toFixed(4)})`,
              `Cov[X, Y] = ${frac(ex3Num, coeffSum)} − (${frac(exNum, coeffSum)})(${frac(ex2Num, coeffSum)}) = ${cov.toFixed(4)}`,
            ],
          },
          {
            title: 'Evaluate σ_Y² directly from definition (16.48) and compute Corr[X, Y]',
            detail: 'Sum (j² − μ_Y)² f(j) across faces 1 to 6 as shown on textbook p. 688.',
            ladderLines: [
              `σ_Y² = (${w1}p)(1² − μ_Y)² + p(2² − μ_Y)² + p(3² − μ_Y)²`,
              `     + p(4² − μ_Y)² + p(5² − μ_Y)² + (${w6}p)(6² − μ_Y)²`,
              `     = ${varY.toFixed(4)}`,
              `Corr[X, Y] = Cov[X, Y] / (σ_X σ_Y) = ${cov.toFixed(4)} / √(${varX.toFixed(4)} × ${varY.toFixed(4)}) = ${corr.toFixed(3)}`,
            ],
          },
        ],
        finalAnswer: `Cov[X, Y] = ${cov.toFixed(4)}, σ_Y² = ${varY.toFixed(4)}, Corr[X, Y] ≈ ${corr.toFixed(3)}.`,
      };
    },
  },
  {
    id: 'ex-16-12-card-matrix',
    topicId: '16.12',
    sourceRef: 'Riley & Hobson §16.12.3 (Full 4×4 Card Correlation Matrix)',
    title: 'Establishing the Complete 4×4 Correlation Matrix for W, X, Y, Z',
    difficulty: 'Exam Challenge',
    animationType: 'card-draw',
    defaultParams: { scaleW: 2 },
    randomizeParams: () => ({ scaleW: randChoice([1, 2, 3]) }),
    buildInstance: ({ scaleW }) => {
      // Exact definitions from Riley & Hobson p. 690 (parameterized by W's heart value scaleW):
      // W = scaleW if Heart (13/52 = 1/4), 0 otherwise
      // X = 4 if A/K/Q (12/52 = 3/13), 2 if J/10 (8/52 = 2/13), 0 otherwise
      // Y = 1 if Red (26/52 = 1/2), 0 otherwise
      // Z = 2 if Black & A/K/Q (6/52), 0 otherwise
      const muW = scaleW / 4;
      const varW = (scaleW * scaleW) / 4 - muW * muW; // (3/16) scaleW^2
      const muX = 16 / 13;
      const varX = 472 / 169;
      const muY = 1 / 2;
      const varY = 1 / 4;
      const muZ = 3 / 13;
      const varZ = 69 / 169;

      // Pairwise expectations & covariances
      // Hearts have 3 A/K/Q (out of 52) and 2 J/10 (out of 52)
      const eWX = scaleW * 4 * (3 / 52) + scaleW * 2 * (2 / 52); // 16*scaleW/52 = 4*scaleW/13 = muW * muX!
      const covWX = eWX - muW * muX;

      const eWY = scaleW * 1 * (1 / 4); // Hearts are all Red
      const covWY = eWY - muW * muY;

      const eWZ = 0; // Heart cannot be Black
      const covWZ = eWZ - muW * muZ;

      const eXY = 4 * 1 * (6 / 52) + 2 * 1 * (4 / 52); // 32/52 = 8/13 = muX * muY!
      const covXY = eXY - muX * muY;

      const eXZ = 4 * 2 * (6 / 52); // Black A/K/Q gives X=4, Z=2 -> 48/52 = 12/13
      const covXZ = eXZ - muX * muZ; // 12/13 - 48/169 = 108/169

      const eYZ = 0; // Red cannot be Black A/K/Q
      const covYZ = eYZ - muY * muZ; // -3/26

      const corrWX = covWX / Math.sqrt(varW * varX);
      const corrWY = covWY / Math.sqrt(varW * varY);
      const corrWZ = covWZ / Math.sqrt(varW * varZ);
      const corrXY = covXY / Math.sqrt(varX * varY);
      const corrXZ = covXZ / Math.sqrt(varX * varZ);
      const corrYZ = covYZ / Math.sqrt(varY * varZ);

      return {
        problem: `A card is drawn at random from a 52-card pack: W = ${scaleW} if heart (0 else); X = 4 if ace, king, or queen, 2 if jack or 10 (0 else); Y = 1 if red (0 else); Z = 2 if black AND ace, king, or queen (0 else). Follow Riley & Hobson's full calculation to compute all 4 means, 4 variances, 6 covariances, 6 correlations, and assemble the 4×4 correlation matrix ρ.`,
        hint: 'Calculate all four μ_U, all four σ_U² = E[U²] − μ_U², all six E[UV] − μ_U μ_V, and normalize each by √(σ_U² σ_V²) before writing the symmetric 4×4 matrix.',
        checkPrompt: 'Enter Corr[X, Z] (≈ 0.598) as a decimal:',
        expectedNumeric: corrXZ,
        tolerance: 0.015,
        unitOrFormat: `${corrXZ.toFixed(3)}`,
        ladderSteps: [
          {
            title: 'Step 1: Compute all 4 means μ_W, μ_X, μ_Y, μ_Z',
            detail: 'Multiply each non-zero score by its exact card probability.',
            ladderLines: [
              `μ_W = ${scaleW} × (1/4) = ${frac(scaleW, 4)} (${muW.toFixed(4)})`,
              `μ_X = 4 × (3/13) + 2 × (2/13) = 16/13 (${muX.toFixed(4)})`,
              `μ_Y = 1 × (1/2) = 1/2 (0.5000)`,
              `μ_Z = 2 × (6/52) = 3/13 (${muZ.toFixed(4)})`,
            ],
          },
          {
            title: 'Step 2: Compute all 4 variances via σ_U² = E[U²] − (E[U])²',
            detail: 'Square the outcomes, take expectation, and subtract μ_U².',
            ladderLines: [
              `σ_W² = ${scaleW * scaleW} × (1/4) − (${frac(scaleW, 4)})² = ${frac(3 * scaleW * scaleW, 16)} (${varW.toFixed(4)})`,
              `σ_X² = 16 × (3/13) + 4 × (2/13) − (16/13)² = 472/169 (${varX.toFixed(4)})`,
              `σ_Y² = 1 × (1/2) − (1/2)² = 1/4 (0.2500)`,
              `σ_Z² = 4 × (6/52) − (3/13)² = 69/169 (${varZ.toFixed(4)})`,
            ],
          },
          {
            title: 'Step 3: Compute all 6 pairwise expectations E[UV] and Cov[U, V]',
            detail: 'Identify joint card counts out of 52 for each pair.',
            ladderLines: [
              `E[WX] = ${scaleW}(4)(3/52) + ${scaleW}(2)(2/52) = ${frac(4 * scaleW, 13)}  ⇒  Cov[W, X] = ${covWX.toFixed(4)} (= 0)`,
              `E[WY] = ${scaleW}(1)(1/4) = ${frac(scaleW, 4)}                           ⇒  Cov[W, Y] = ${frac(scaleW, 8)} (${covWY.toFixed(4)})`,
              `E[WZ] = 0 (heart ≠ black)                        ⇒  Cov[W, Z] = −${frac(3 * scaleW, 52)} (${covWZ.toFixed(4)})`,
              `E[XY] = 4(1)(6/52) + 2(1)(4/52) = 8/13           ⇒  Cov[X, Y] = ${covXY.toFixed(4)} (= 0)`,
              `E[XZ] = 4(2)(6/52) = 12/13                       ⇒  Cov[X, Z] = 108/169 (${covXZ.toFixed(4)})`,
              `E[YZ] = 0 (red ≠ black)                          ⇒  Cov[Y, Z] = −3/26 (${covYZ.toFixed(4)})`,
            ],
          },
          {
            title: 'Step 4: Compute all 6 correlations & write 4×4 matrix ρ',
            detail: 'Notice Corr[W, Y], Corr[W, Z] are independent of W scaling.',
            ladderLines: [
              `Corr[W, X] = ${corrWX.toFixed(3)},  Corr[X, Y] = ${corrXY.toFixed(3)},  Corr[W, Y] = ${corrWY.toFixed(3)}`,
              `Corr[W, Z] = ${corrWZ.toFixed(3)},  Corr[X, Z] = ${corrXZ.toFixed(3)},  Corr[Y, Z] = ${corrYZ.toFixed(3)}`,
              `ρ = [[1.00, 0.00, ${corrWY.toFixed(2)}, ${corrWZ.toFixed(2)} ; 0.00, 1.00, 0.00, ${corrXZ.toFixed(2)} ; ${corrWY.toFixed(2)}, 0.00, 1.00, ${corrYZ.toFixed(2)} ; ${corrWZ.toFixed(2)}, ${corrXZ.toFixed(2)}, ${corrYZ.toFixed(2)}, 1.00]]`,
            ],
          },
        ],
        finalAnswer: `Corr[W,Y]=0.577, Corr[W,Z]=−0.209, Corr[X,Z]=0.598, Corr[Y,Z]=−0.361, Corr[W,X]=Corr[X,Y]=0.`,
      };
    },
  },
];
