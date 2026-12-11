import { Topic } from '../types/study';

export const TOPICS: Topic[] = [
  {
    id: '16.1',
    number: '16.1',
    category: 'Foundations',
    title: 'Venn Diagrams & Set Operations',
    shortTitle: 'Venn Diagrams',
    bookPages: 'pp. 612–617',
    pageStart: 612,
    pageEnd: 617,
    readMinutes: 18,
    summary:
      'Introduces trials, outcomes, sample space S, events as subsets of S, unions, intersections, complements, set-algebra laws, and De Morgan’s laws via Venn diagrams.',
    learningObjectives: [
      'Represent outcomes, sample space S, empty event ∅, and compound events inside Venn diagrams.',
      'Combine events with union (∪), intersection (∩), complement (Ā), and set difference (A − B).',
      'Apply commutative, associative, idempotent, and distributive laws to simplify event expressions.',
      'Prove set-theoretic identities using De Morgan’s laws and count the 2ⁿ regions of n-event Venn diagrams.',
    ],
    visualizer: 'venn',
    visualizerTitle: 'Interactive Venn Diagram & De Morgan Explorer',
    subsections: [
      {
        id: '16.1-basics',
        code: '§ 16.1.1',
        title: 'Sample Space, Unions, Intersections & Complements',
        explanation:
          'A random experiment or trial produces an outcome belonging to the sample space S. An event A is any subset of outcomes in S; its complement Ā contains all outcomes in S outside A. When an outcome satisfies A or B (or both), it lies in the union A ∪ B; when it satisfies both A and B simultaneously, it lies in the intersection A ∩ B. For n general events, the Venn diagram partitions S into 2ⁿ elementary regions, with ⁿCᵣ regions formed by r-fold intersections.',
        keyPoints: [
          'Union: A₁ ∪ A₂ ∪ ··· ∪ Aₙ occurs if at least one Aᵢ occurs.',
          'Intersection: A₁ ∩ A₂ ∩ ··· ∩ Aₙ occurs if every Aᵢ occurs simultaneously.',
          'Complement: A ∪ Ā = S and A ∩ Ā = ∅; Set difference: A − B = A ∩ B̄.',
          'Mutually exclusive (disjoint) events cannot co-occur: A ∩ B = ∅.',
        ],
        formulas: [
          { label: 'Complement Identities', expression: 'A ∪ Ā = S,   A ∩ Ā = ∅' },
          { label: 'Set Difference', expression: 'A − B = A ∩ B̄' },
          { label: 'n-Event Venn Regions', expression: 'Total regions = 2ⁿ,   r-fold regions = ⁿCᵣ' },
        ],
      },
      {
        id: '16.1-algebra',
        code: '§ 16.1.2',
        title: 'Algebra of Events & De Morgan’s Laws',
        explanation:
          'Union and intersection satisfy commutative, associative, and idempotent laws, plus symmetric distributive laws. De Morgan’s laws invert complements across unions and intersections, enabling formal algebraic proofs of event identities without relying solely on shading diagrams.',
        keyPoints: [
          'Commutative: A ∪ B = B ∪ A and A ∩ B = B ∩ A.',
          'Associative: (A ∪ B) ∪ C = A ∪ (B ∪ C) and (A ∩ B) ∩ C = A ∩ (B ∩ C).',
          'Idempotent: A ∪ A = A and A ∩ A = A; Identity/Null: A ∪ ∅ = A, A ∩ S = A.',
          'Distributive: ∩ distributes over ∪ AND ∪ distributes over ∩.',
        ],
        formulas: [
          { label: 'Distributive Laws', expression: 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C),   A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)' },
          { label: "De Morgan's Law I", expression: '‾(A ∪ B) = Ā ∩ B̄' },
          { label: "De Morgan's Law II", expression: '‾(A ∩ B) = Ā ∪ B̄' },
        ],
        derivationLadder: {
          title: 'Ladder Proof: (A − B) ∪ (A ∩ B) = A',
          rungs: [
            '(A − B) ∪ (A ∩ B)',
            '= (A ∩ B̄) ∪ (A ∩ B)       [definition of set difference A − B = A ∩ B̄]',
            '= A ∩ (B̄ ∪ B)             [distributive law: ∩ over ∪]',
            '= A ∩ S                    [complement identity: B̄ ∪ B = S]',
            '= A                        [intersection with sample space S]',
          ],
        },
        pitfall: 'Unlike ordinary arithmetic multiplication/addition, union distributes over intersection just as intersection distributes over union.',
      },
    ],
  },
  {
    id: '16.2',
    number: '16.2',
    category: 'Foundations',
    title: 'Probability Axioms, Conditional Probability & Bayes’ Theorem',
    shortTitle: 'Probability & Bayes',
    bookPages: 'pp. 617–627',
    pageStart: 617,
    pageEnd: 627,
    readMinutes: 28,
    summary:
      'Develops probability axioms (frequentist & subjective interpretations), the n-event inclusion-exclusion theorem, total probability law, conditional probability, statistical independence, and Bayes’ theorem.',
    learningObjectives: [
      'Derive complement and addition laws from Kolmogorov axioms 0 ≤ Pr(A) ≤ 1 and Pr(S) = 1.',
      'Apply the general inclusion-exclusion formula for n overlapping events.',
      'Distinguish mutually exclusive events from statistically independent events and sampling with/without replacement.',
      'Compute posterior probabilities from priors and likelihoods using Bayes’ theorem.',
    ],
    visualizer: 'bayes',
    visualizerTitle: 'Bayes’ Theorem & Diagnostic Updating Lab',
    subsections: [
      {
        id: '16.2.1',
        code: '§ 16.2.1',
        title: 'Axioms, Addition Law & Inclusion-Exclusion',
        explanation:
          'Every event A satisfies 0 ≤ Pr(A) ≤ 1, with Pr(S) = 1 and Pr(∅) = 0. If A and B are mutually exclusive, Pr(A ∪ B) = Pr(A) + Pr(B). Setting B = Ā immediately gives Pr(Ā) = 1 − Pr(A). When events overlap, inclusion-exclusion corrects for double, triple, and higher-order overlaps.',
        keyPoints: [
          'Exhaustive mutually exclusive partition {Aᵢ}: Σᵢ Pr(Aᵢ) = 1.',
          'Total probability law: Pr(B) = Σᵢ Pr(Aᵢ ∩ B) = Σᵢ Pr(Aᵢ) Pr(B | Aᵢ).',
          'For n overlapping events, alternating signs (−1)^{k+1} sum over all k-fold intersections.',
        ],
        formulas: [
          { label: 'Two-Event Union', expression: 'Pr(A ∪ B) = Pr(A) + Pr(B) − Pr(A ∩ B)' },
          { label: 'Three-Event Union', expression: 'Pr(A∪B∪C) = ΣPr(Aᵢ) − ΣPr(Aᵢ∩Aⱼ) + Pr(A∩B∩C)' },
          { label: 'n-Event Inclusion-Exclusion', expression: 'Pr(⋃ Aᵢ) = ΣPr(Aᵢ) − ΣPr(Aᵢ∩Aⱼ) + ⋯ + (−1)ⁿ⁺¹ Pr(⋂ Aᵢ)' },
        ],
      },
      {
        id: '16.2.2',
        code: '§ 16.2.2',
        title: 'Conditional Probability & Independence',
        explanation:
          'Conditioning on event B restricts the effective sample space to B, yielding Pr(A | B) = Pr(A ∩ B) / Pr(B). Events A and B are statistically independent if knowing B occurred does not alter the likelihood of A: Pr(A | B) = Pr(A), equivalently Pr(A ∩ B) = Pr(A)Pr(B). Mutual independence of n events requires this factorization for every subset of indices.',
        keyPoints: [
          'Product / Chain rule: Pr(A ∩ B) = Pr(A | B)Pr(B) = Pr(B | A)Pr(A).',
          'Sampling WITH replacement gives independent draws; WITHOUT replacement gives dependent draws.',
          'Conditional addition law for disjoint {Aᵢ}: Pr(A | B) = Σᵢ Pr(Aᵢ | B).',
        ],
        formulas: [
          { label: 'Conditional Probability', expression: 'Pr(A | B) = Pr(A ∩ B) / Pr(B),   Pr(B) > 0' },
          { label: 'Independence Condition', expression: 'Pr(A ∩ B) = Pr(A) Pr(B)' },
          { label: 'Total Probability Law', expression: 'Pr(B) = Σᵢ Pr(Aᵢ) Pr(B | Aᵢ)' },
        ],
        pitfall: 'Mutually exclusive events (Pr(A ∩ B) = 0) with non-zero probabilities are NEVER independent, because if A happens, B definitely did not!',
      },
      {
        id: '16.2.3',
        code: '§ 16.2.3',
        title: "Bayes' Theorem",
        explanation:
          "Since Pr(A ∩ B) = Pr(A)Pr(B | A) = Pr(B)Pr(A | B), dividing by Pr(B) yields Bayes' theorem. It turns a forward likelihood Pr(B | A) (e.g. test positive given disease) into an inverse posterior probability Pr(A | B) (e.g. disease given positive test), showing why rare-event base rates dominate screening tests.",
        keyPoints: [
          'Prior Pr(Aᵢ) represents probability before evidence B arrives.',
          'Odds ratio form compares two competing hypotheses A and C: Pr(A|B)/Pr(C|B) = [Pr(A)/Pr(C)] · [Pr(B|A)/Pr(B|C)].',
        ],
        formulas: [
          { label: "Bayes' Theorem (General)", expression: 'Pr(A | B) = [Pr(A) Pr(B | A)] / Σᵢ Pr(Aᵢ) Pr(B | Aᵢ)' },
          { label: "Bayes' Theorem (Binary)", expression: 'Pr(A | B) = [Pr(A) Pr(B | A)] / [Pr(A) Pr(B | A) + Pr(Ā) Pr(B | Ā)]' },
          { label: 'Relative Odds Form', expression: 'Pr(A | B) / Pr(C | B) = [Pr(A) Pr(B | A)] / [Pr(C) Pr(B | C)]' },
        ],
      },
    ],
  },
  {
    id: '16.3',
    number: '16.3',
    category: 'Counting & Physics',
    title: 'Permutations, Combinations & Particle Statistics',
    shortTitle: 'Counting & Statistics',
    bookPages: 'pp. 627–633',
    pageStart: 627,
    pageEnd: 633,
    readMinutes: 26,
    summary:
      'Covers ordered permutations, distinguishable permutations of identical objects, combinations with and without replacement, multinomial partitioning, and Maxwell–Boltzmann, Bose–Einstein, and Fermi–Dirac particle statistics.',
    learningObjectives: [
      'Compute permutations ⁿPₖ and distinguishable arrangements n! / (n₁!n₂!···nₘ!) with repeated types.',
      'Calculate combinations ⁿCₖ without replacement and ⁿ⁺ᵏ⁻¹Cₖ with replacement.',
      'Apply multinomial coefficients to card deals and dividing n objects into m piles.',
      'Derive Maxwell–Boltzmann, Bose–Einstein, and Fermi–Dirac microstate multiplicities W{nᵢ}.',
    ],
    visualizer: 'counting',
    visualizerTitle: 'Combinatorics & Quantum Particle Statistics Calculator',
    subsections: [
      {
        id: '16.3.1',
        code: '§ 16.3.1',
        title: 'Permutations (Ordered Arrangements)',
        explanation:
          'Selecting k objects sequentially from n distinct objects without replacement allows n choices for the first, n − 1 for the second, down to n − k + 1 for the kth, giving ⁿPₖ = n!/(n − k)!. With replacement, each slot has n choices giving nᵏ. If n objects consist of m types with nᵢ identical objects of type i, permuting identical objects yields the same arrangement, dividing n! by n₁!n₂!···nₘ!.',
        keyPoints: [
          'Without replacement (distinct): ⁿPₖ = n! / (n − k)!; for all n objects, ⁿPₙ = n!.',
          'With replacement: nᵏ ordered arrangements.',
          'Distinguishable permutations of repeated types: n! / (n₁! n₂! ··· nₘ!).',
        ],
        formulas: [
          { label: 'Permutations (no replacement)', expression: 'ⁿPₖ = n! / (n − k)!' },
          { label: 'Distinguishable Permutations', expression: 'n! / (n₁! n₂! ··· nₘ!),   Σ nᵢ = n' },
        ],
      },
      {
        id: '16.3.2',
        code: '§ 16.3.2',
        title: 'Combinations, Multinomials & Particle Statistics',
        explanation:
          'When order does not matter, divide ⁿPₖ by k! to obtain ⁿCₖ. Choosing k items with replacement from n types maps to arranging k crosses and n − 1 vertical dividers ("stars and bars"), yielding ⁿ⁺ᵏ⁻¹Cₖ. In statistical mechanics, N non-interacting particles occupy R energy levels of degeneracy gᵢ with nᵢ particles in level i under four physical regimes.',
        keyPoints: [
          'Maxwell–Boltzmann (distinguishable, unlimited occupancy): W_MB = N! Πᵢ (gᵢⁿⁱ / nᵢ!).',
          'Bose–Einstein (indistinguishable bosons, unlimited occupancy): W_BE = Πᵢ (nᵢ + gᵢ − 1)! / [nᵢ!(gᵢ − 1)!].',
          'Fermi–Dirac (indistinguishable fermions, ≤ 1 per quantum state, nᵢ ≤ gᵢ): W_FD = Πᵢ gᵢ! / [nᵢ!(gᵢ − nᵢ)!].',
          'Distinguishable with ≤ 1 per state: W = N! Πᵢ gᵢ! / [nᵢ!(gᵢ − nᵢ)!].',
        ],
        formulas: [
          { label: 'Combinations (no replacement)', expression: 'ⁿCₖ = n! / [(n − k)! k!]' },
          { label: 'Combinations (with replacement)', expression: 'ⁿ⁺ᵏ⁻¹Cₖ = (n + k − 1)! / [(n − 1)! k!]' },
          { label: 'Multinomial Expansion', expression: '(x₁+⋯+xₘ)ⁿ = Σ [n! / (n₁!···nₘ!)] x₁ⁿ¹···xₘⁿᵐ' },
        ],
      },
    ],
  },
  {
    id: '16.4',
    number: '16.4',
    category: 'Random Variables',
    title: 'Random Variables, PDFs & Cumulative Distributions',
    shortTitle: 'Random Variables & PDFs',
    bookPages: 'pp. 633–638',
    pageStart: 633,
    pageEnd: 638,
    readMinutes: 22,
    summary:
      'Defines discrete and continuous random variables, probability functions f(x), probability density functions (PDFs), cumulative probability functions F(x), Dirac delta representation, and independent joint RVs.',
    learningObjectives: [
      'Normalize discrete probability laws Σ pᵢ = 1 and continuous PDFs ∫ f(x) dx = 1.',
      'Convert between PDF f(x) and cumulative distribution function F(x) = ∫₋∞ˣ f(u) du.',
      'Represent discrete random variables inside continuous integrals via Dirac delta functions.',
      'Factor joint PDFs h(x, y) = f(x) g(y) for statistically independent random variables.',
    ],
    visualizer: 'rv-moments',
    visualizerTitle: 'PDF, CDF & Moments Interactive Explorer',
    subsections: [
      {
        id: '16.4.1',
        code: '§ 16.4.1',
        title: 'Discrete Random Variables',
        explanation:
          'A discrete RV X takes countable values x₁, x₂, …, xₙ with probabilities pᵢ = Pr(X = xᵢ). Its cumulative probability function F(x) = Pr(X ≤ x) is a right-continuous step function jumping upward by pᵢ at each xᵢ, satisfying Pr(l₁ < X ≤ l₂) = F(l₂) − F(l₁).',
        keyPoints: [
          'Normalization: Σᵢ f(xᵢ) = 1.',
          'Interval sum: Pr(l₁ < X ≤ l₂) = Σ_{l₁ < xᵢ ≤ l₂} f(xᵢ) = F(l₂) − F(l₁).',
        ],
        formulas: [
          { label: 'Discrete PF & CPF', expression: 'f(xᵢ) = Pr(X = xᵢ),   F(x) = Σ_{xᵢ ≤ x} f(xᵢ)' },
        ],
      },
      {
        id: '16.4.2-3',
        code: '§ 16.4.2–16.4.3',
        title: 'Continuous PDFs, Dirac Delta Link & Independent RVs',
        explanation:
          'For a continuous RV X, Pr(x < X ≤ x + dx) = f(x)dx where f(x) ≥ 0 is a density (it can exceed 1 locally, while ∫ f(x)dx = 1). A discrete RV can be embedded in continuous formalism as f(x) = Σ pᵢ δ(x − xᵢ). Multiple RVs X, Y are independent iff their joint PDF factors: f(x, y) = g(x)h(y).',
        keyPoints: [
          'Single point probability vanishes for continuous RVs: Pr(X = a) = 0.',
          'Derivative relation: f(x) = dF(x)/dx and F(x) = ∫₋∞ˣ f(u) du.',
          'Independent sets: Pr(a₁ < X ≤ a₂, b₁ < Y ≤ b₂) = [∫ₐ₁ᵃ² g(x)dx][∫_b₁^b₂ h(y)dy].',
        ],
        formulas: [
          { label: 'Continuous CDF & PDF', expression: 'F(x) = ∫₋∞ˣ f(u) du,   f(x) = dF/dx' },
          { label: 'Dirac Delta Embedding', expression: 'f(x) = Σᵢ₌₁ⁿ pᵢ δ(x − xᵢ)' },
          { label: 'Independent Joint PDF', expression: 'f(x, y) = g(x) h(y)' },
        ],
      },
    ],
  },
  {
    id: '16.5',
    number: '16.5',
    category: 'Random Variables',
    title: 'Properties of Distributions: Mean, Variance, Chebyshev & Moments',
    shortTitle: 'Properties & Moments',
    bookPages: 'pp. 638–642',
    pageStart: 638,
    pageEnd: 642,
    readMinutes: 24,
    summary:
      'Quantifies distribution center (mean, mode, median, quantiles), dispersion (variance, standard deviation, Chebyshev’s inequality), and shape via raw and central moments.',
    learningObjectives: [
      'Compute expectation values E[g(X)] for discrete and continuous random variables.',
      'Find mode, median F(M) = 1/2, quartiles, and nth percentile Pₙ.',
      'Apply variance identities V[X] = E[X²] − μ², V[aX + b] = a²V[X], and Chebyshev’s bound.',
      'Evaluate k-th moments μₖ = E[Xᵏ] and central moments νₖ = E[(X − μ)ᵏ].',
    ],
    visualizer: 'rv-moments',
    visualizerTitle: 'Mean, Mode, Median & Variance Visualizer',
    subsections: [
      {
        id: '16.5.1-2',
        code: '§ 16.5.1–16.5.2',
        title: 'Expectation, Mode, Median & Percentiles',
        explanation:
          'The mean μ = E[X] weights every value by its probability (provided the sum/integral converges absolutely). The mode locates the global maximum of f(x), while the median M divides total probability in half: F(M) = 1/2. Lower and upper quartiles satisfy F(Q₁) = 1/4 and F(Q₃) = 3/4, and the nth percentile Pₙ satisfies F(Pₙ) = n/100.',
        keyPoints: [
          'Linearity of expectation: E[aX + b] = aE[X] + b.',
          'For skewed distributions like Hydrogen 1s radial distance, Mode (a₀) < Median < Mean (1.5a₀).',
        ],
        formulas: [
          { label: 'Expectation Value', expression: 'E[g(X)] = ∫₋∞^∞ g(x) f(x) dx   or   Σⱼ g(xⱼ) f(xⱼ)' },
          { label: 'Median & Percentiles', expression: 'F(M) = 1/2,   F(Pₙ) = n / 100' },
        ],
      },
      {
        id: '16.5.3-4',
        code: '§ 16.5.3–16.5.4',
        title: "Variance, Chebyshev's Inequality & Moments",
        explanation:
          "Variance V[X] = σ² = E[(X − μ)²] measures spread around μ. Regardless of distribution shape, Chebyshev's inequality guarantees Pr(|X − μ| ≥ c) ≤ σ²/c² (so at most 1/4 of probability lies ≥ 2σ from μ, and ≤ 1/9 lies ≥ 3σ away). Higher moments μₖ = E[Xᵏ] and central moments νₖ = E[(X − μ)ᵏ] capture asymmetry and kurtosis.",
        keyPoints: [
          'Variance shortcut: V[X] = E[X²] − (E[X])² = μ₂ − μ₁².',
          'Scaling & shifting: V[a] = 0 and V[aX + b] = a² V[X].',
          "Chebyshev's bound: Pr(|X − μ| ≥ kσ) ≤ 1/k² for any distribution with finite σ².",
        ],
        formulas: [
          { label: 'Variance Identity', expression: 'V[X] = σ² = E[(X − μ)²] = E[X²] − μ²' },
          { label: "Chebyshev's Inequality", expression: 'Pr(|X − μ| ≥ c) ≤ σ² / c²' },
          { label: 'Moments & Central Moments', expression: 'μₖ = E[Xᵏ],   νₖ = E[(X − μ)ᵏ]' },
        ],
        pitfall: 'In quantum wavefunctions |ψ(r)|² dV, always include the spherical volume element dV = 4πr² dr before integrating for radial moments ⟨r⟩ and ⟨r²⟩.',
      },
    ],
  },
  {
    id: '16.6',
    number: '16.6',
    category: 'Transformations',
    title: 'Functions of Random Variables & Convolutions',
    shortTitle: 'Functions of RVs',
    bookPages: 'pp. 642–646',
    pageStart: 642,
    pageEnd: 646,
    readMinutes: 24,
    summary:
      'Derives PDFs of transformed variables Y = Y(X) and multi-variable functions Z(X, Y) (sums via convolution and products), plus Taylor-series error propagation.',
    learningObjectives: [
      'Transform a continuous PDF via g(y) = f(x(y)) |dx/dy| and verify probability conservation.',
      'Derive the convolution integral for Z = X + Y and product integral for W = XY.',
      'Compute exact E[aX + bY] and V[aX + bY] = a²V[X] + b²V[Y] for independent RVs.',
      'Apply first-order Taylor propagation for E[Z(X, Y)] and V[Z(X, Y)].',
    ],
    visualizer: 'transform',
    visualizerTitle: 'Change-of-Variable & PDF Transformation Lab',
    subsections: [
      {
        id: '16.6.1-2',
        code: '§ 16.6.1–16.6.2',
        title: 'Change of Variables, Sums (Convolution) & Products',
        explanation:
          'Conserving probability inside an interval gives g(y)dy = f(x)dx, or g(y) = f(x(y))|dx/dy| when Y(X) has a unique inverse. For two independent RVs X, Y with PDFs g(x), h(y), integrating f(x, y) over the strip z < Z(x, y) ≤ z + dz yields the convolution p(z) = (g ∗ h)(z) for sums Z = X + Y and the |x|⁻¹ weighted integral for products W = XY.',
        keyPoints: [
          'Always take absolute value |dx/dy| so g(y) ≥ 0 even when Y(X) is decreasing.',
          'Uniformization trick: Y = F(X) is ALWAYS uniformly distributed on [0, 1].',
          'Product PDF: q(w) = ∫₋∞^∞ g(x) h(w/x) (1/|x|) dx.',
        ],
        formulas: [
          { label: 'Single-Variable Transform', expression: 'g(y) = f(x(y)) |dx/dy|' },
          { label: 'Sum Convolution (Z = X + Y)', expression: 'p(z) = ∫₋∞^∞ g(x) h(z − x) dx' },
          { label: 'Product PDF (W = XY)', expression: 'q(w) = ∫₋∞^∞ g(x) h(w/x) |x|⁻¹ dx' },
        ],
      },
      {
        id: '16.6.3',
        code: '§ 16.6.3',
        title: 'Expectation, Variance of Combinations & Error Propagation',
        explanation:
          'Using E[Z] = ∫ Z(x,y) f(x,y) dx dy avoids computing p(z) explicitly. Expectation is always linear: E[aX + bY] = aE[X] + bE[Y]. For independent RVs, V[aX + bY + c] = a²V[X] + b²V[Y], meaning V[X + Y] = V[X − Y] = V[X] + V[Y]. Expanding Z(X, Y) to first order about (μ_X, μ_Y) yields experimental error propagation.',
        keyPoints: [
          'V[X − Y] = V[X] + V[Y] (uncertainties add even when measurements are subtracted!).',
          'First-order Taylor approximation: E[Z(X,Y)] ≈ Z(μ_X, μ_Y).',
        ],
        formulas: [
          { label: 'Linear Combination (IRVs)', expression: 'E[aX + bY] = aE[X] + bE[Y],   V[aX + bY + c] = a²V[X] + b²V[Y]' },
          { label: 'Error Propagation (IRVs)', expression: 'V[Z(X,Y)] ≈ (∂Z/∂X)² V[X] + (∂Z/∂Y)² V[Y]  at (μ_X, μ_Y)' },
        ],
      },
    ],
  },
  {
    id: '16.7',
    number: '16.7',
    category: 'Transformations',
    title: 'Probability & Moment Generating Functions',
    shortTitle: 'Generating Functions',
    bookPages: 'pp. 646–654',
    pageStart: 646,
    pageEnd: 654,
    readMinutes: 26,
    summary:
      'Introduces PGFs Π_X(t) for discrete integer RVs and MGFs M_X(t) for both discrete and continuous RVs, proving moment extraction, affine scaling, and fixed/variable-length sum laws.',
    learningObjectives: [
      'Construct PGFs Π_X(t) = Σ fₙ tⁿ and recover probabilities fₙ = Π_X⁽ⁿ⁾(0)/n!.',
      'Extract mean and variance from PGF derivatives at t = 1 and MGF derivatives at t = 0.',
      'Apply affine rule M_{aX+b}(t) = e^{bt} M_X(at) to generate central moments.',
      'Compute generating functions for fixed-N sums and compound variable-N sums.',
    ],
    visualizer: 'generating',
    visualizerTitle: 'PGF & MGF Derivative / Sum Explorer',
    subsections: [
      {
        id: '16.7.1',
        code: '§ 16.7.1',
        title: 'Probability Generating Functions (Discrete Only)',
        explanation:
          'For a non-negative integer RV X with fₙ = Pr(X = n), the PGF is Π_X(t) = E[t^X] = Σ_{n=0}^∞ fₙ tⁿ. Normalization gives Π_X(1) = 1. Differentiating once and evaluating at t = 1 yields μ = Π′_X(1), and the second derivative yields E[X(X − 1)] = Π″_X(1). For independent sums S_N = X₁ + ⋯ + X_N, PGFs multiply; when N itself is random with PGF χ_N(t), the compound PGF is χ_N(Π_X(t)).',
        keyPoints: [
          'Recover individual probability: fₙ = (1/n!) Π_X⁽ⁿ⁾(0).',
          'Variance via PGF: σ² = Π″_X(1) + Π′_X(1) − [Π′_X(1)]².',
          'Fixed independent sum: Π_{S_N}(t) = Πᵢ Π_{Xᵢ}(t).',
          'Random-length sum (N has PGF χ_N): Π_{S_N}(t) = χ_N(Π_X(t)).',
        ],
        formulas: [
          { label: 'PGF Definition', expression: 'Π_X(t) = E[t^X] = Σ_{n=0}^∞ fₙ tⁿ,   Π_X(1) = 1' },
          { label: 'PGF Mean & Variance', expression: 'μ = Π′(1),   σ² = Π″(1) + Π′(1) − [Π′(1)]²' },
          { label: 'Compound Random Sum', expression: 'Π_{S_N}(t) = χ_N(Π_X(t))' },
        ],
      },
      {
        id: '16.7.2',
        code: '§ 16.7.2',
        title: 'Moment Generating Functions (Discrete & Continuous)',
        explanation:
          'The MGF M_X(t) = E[e^{tX}] generalizes PGFs to continuous distributions via M_X(t) = Π_X(eᵗ) (equivalently Π_X(t) = M_X(ln t)). Expanding e^{tX} = Σ (tX)ⁿ/n! shows E[Xⁿ] = M_X⁽ⁿ⁾(0). By the uniqueness theorem, two RVs with identical MGFs have identical distributions.',
        keyPoints: [
          'Always M_X(0) = 1; Central moments come from M_{X−μ}(t) = e^{−μt} M_X(t).',
          'Linear sum of independent RVs L = Σ cᵢ Xᵢ gives M_L(t) = Πᵢ M_{Xᵢ}(cᵢ t).',
          'Variable-length sum of i.i.d. RVs: M_{S_N}(t) = χ_N(M_X(t)).',
        ],
        formulas: [
          { label: 'MGF Definition & Link', expression: 'M_X(t) = E[e^{tX}] = Π_X(eᵗ)' },
          { label: 'Moments & Variance', expression: 'E[Xⁿ] = M_X⁽ⁿ⁾(0),   σ² = M″(0) − [M′(0)]²' },
          { label: 'Shifting & Scaling', expression: 'M_{aX+b}(t) = e^{bt} M_X(at)' },
        ],
      },
    ],
  },
  {
    id: '16.8',
    number: '16.8',
    category: 'Distributions',
    title: 'Important Discrete Distributions',
    shortTitle: 'Discrete Distributions',
    bookPages: 'pp. 654–666',
    pageStart: 654,
    pageEnd: 666,
    readMinutes: 30,
    summary:
      'Complete treatment of Table 16.1 discrete laws: Binomial, Multinomial, Geometric & Negative Binomial, Hypergeometric, and Poisson (including Poisson limit derivation and recurrence).',
    learningObjectives: [
      'Apply Binomial Bin(n, p) and Multinomial distributions to multi-trial counting problems.',
      'Distinguish Geometric (trials to 1st success) from Negative Binomial (failures before rth success).',
      'Use Hypergeometric sampling without replacement and its finite-population variance correction.',
      'Derive Poisson Po(λ) from Bin(n, p) as n → ∞, np = λ, use its recurrence, and sum independent Poissons.',
    ],
    visualizer: 'discrete-dist',
    visualizerTitle: 'Discrete Distributions Interactive Simulator (Table 16.1)',
    subsections: [
      {
        id: '16.8.1-2',
        code: '§ 16.8.1–16.8.2',
        title: 'Binomial & Multinomial Distributions',
        explanation:
          'Binomial Bin(n, p) counts x successes in n independent Bernoulli trials (success prob p, failure q = 1 − p). Summing independent Binomials with the SAME p yields X + Y ∼ Bin(n₁ + n₂, p). Multinomial extends this to m mutually exclusive outcomes per trial with probabilities p₁, …, pₘ (Σ pᵢ = 1).',
        keyPoints: [
          'Binomial: f(x) = ⁿCₓ pˣ q^{n−x}, E[X] = np, V[X] = npq, M(t) = (peᵗ + q)ⁿ.',
          'Multinomial: Pr(x₁,…,xₘ) = [n! / (x₁!···xₘ!)] p₁^{x₁}···pₘ^{xₘ}.',
        ],
        formulas: [
          { label: 'Binomial Law & Moments', expression: 'f(x) = ⁿCₓ pˣ q^{n−x},   μ = np,   σ² = npq' },
          { label: 'Multinomial Probability', expression: 'Pr = [n! / (x₁!···xₘ!)] p₁^{x₁}···pₘ^{xₘ}' },
        ],
      },
      {
        id: '16.8.3-4',
        code: '§ 16.8.3–16.8.4',
        title: 'Geometric, Negative Binomial & Hypergeometric',
        explanation:
          'Geometric counts total independent trials x ≥ 1 needed to achieve the first success. Negative Binomial counts failures x ≥ 0 occurring before the rth success (note: Geometric is r = 1 shifted by 1). Hypergeometric models drawing n items WITHOUT replacement from a finite population N containing Np successes and Nq failures.',
        keyPoints: [
          'Geometric: f(x) = q^{x−1} p (x ≥ 1), μ = 1/p, σ² = q/p².',
          'Negative Binomial: f(x) = ʳ⁺ˣ⁻¹Cₓ pʳ qˣ (x ≥ 0), μ = rq/p, σ² = rq/p².',
          'Hypergeometric: E[X] = np, V[X] = npq (N − n)/(N − 1). As N → ∞, approaches Bin(n, p).',
        ],
        formulas: [
          { label: 'Geometric & Neg. Binomial', expression: 'Geo: f(x) = q^{x−1}p, μ = 1/p;   NB: μ = rq/p, σ² = rq/p²' },
          { label: 'Hypergeometric Law', expression: 'f(x) = (NpCx · NqC(n−x)) / NCn,   V = npq(N−n)/(N−1)' },
        ],
      },
      {
        id: '16.8.5',
        code: '§ 16.8.5',
        title: 'Poisson Distribution, Limit Proof & Sums',
        explanation:
          'Taking n → ∞ and p → 0 in Bin(n, p) with λ = np held constant yields Po(λ): f(x) = e^{−λ} λˣ / x!. It also arises from the differential recurrence dPₓ/dt = λ(P_{x−1} − Pₓ) for random arrivals in continuous time. For large n (≥ 50) and small p (≤ 0.1), Po(np) accurately approximates Bin(n, p). Independent Poisson variates sum to Po(λ₁ + λ₂).',
        keyPoints: [
          'Both mean and variance equal λ: E[X] = V[X] = λ.',
          'Poisson recurrence: Pr(X = x + 1) = [λ / (x + 1)] Pr(X = x).',
          'Independent sum: X ∼ Po(λ₁), Y ∼ Po(λ₂) ⇒ X + Y ∼ Po(λ₁ + λ₂).',
        ],
        formulas: [
          { label: 'Poisson Law & MGF', expression: 'f(x) = e^{−λ} λˣ / x!,   M(t) = exp[λ(eᵗ − 1)]' },
          { label: 'Poisson Recurrence', expression: 'Pr(X = x + 1) = [λ / (x + 1)] Pr(X = x)' },
        ],
      },
    ],
  },
  {
    id: '16.9',
    number: '16.9',
    category: 'Distributions',
    title: 'Important Continuous Distributions',
    shortTitle: 'Continuous Distributions',
    bookPages: 'pp. 666–681',
    pageStart: 666,
    pageEnd: 681,
    readMinutes: 32,
    summary:
      'Covers Table 16.2 continuous laws: Uniform, Gaussian (Normal) with standard variable Φ(z) & continuity correction, Exponential, Gamma, Chi-squared with linear constraints, and Cauchy / Breit–Wigner.',
    learningObjectives: [
      'Standardize Gaussian RVs via Z = (X − μ)/σ and apply Φ(−z) = 1 − Φ(z) and 1σ/2σ/3σ limits.',
      'Approximate Binomial and Poisson distributions with a Gaussian using the ±0.5 continuity correction.',
      'Relate Exponential γ(λ, 1), Gamma γ(λ, r), and Chi-squared χ²ₙ = γ(1/2, n/2).',
      'Identify Breit–Wigner resonance parameters (x₀, Γ) and explain why its moments diverge.',
    ],
    visualizer: 'continuous-dist',
    visualizerTitle: 'Continuous Distributions & Gaussian Z-Area Plotter (Table 16.2)',
    subsections: [
      {
        id: '16.9.1-2',
        code: '§ 16.9.1–16.9.2',
        title: 'Uniform, Gaussian N(μ, σ²) & Continuity Correction',
        explanation:
          'Uniform U(a, b) is constant on [a, b] with μ = (a + b)/2 and σ² = (b − a)²/12. Gaussian N(μ, σ²) has inflection points at μ ± σ (where height falls to e^{−1/2} ≈ 0.61 of peak). Standardizing Z = (X − μ)/σ converts any Gaussian to φ(z) and cumulative Φ(z). Independent Gaussians combine as Σ cᵢ Xᵢ ∼ N(Σ cᵢ μᵢ, Σ cᵢ² σᵢ²). Using Stirling’s approximation, both Bin(n, p) ∼ N(np, npq) and Po(λ) ∼ N(λ, λ) (λ ≥ 10) reduce to Gaussians when a ±0.5 continuity correction is included.',
        keyPoints: [
          '1σ: 68.26%, 2σ: 95.44%, 3σ: 99.74% probability around μ.',
          'Continuity correction: integer x becomes [x − 0.5, x + 0.5]; e.g. X > 15 becomes X_cont > 15.5.',
          'Sum/difference of independent Gaussians: X ± Y ∼ N(μ₁ ± μ₂, σ₁² + σ₂²).',
        ],
        formulas: [
          { label: 'Gaussian PDF & MGF', expression: 'f(x) = (1 / σ√2π) exp[−(x−μ)²/(2σ²)],   M(t) = exp(μt + ½σ²t²)' },
          { label: 'Standardization', expression: 'Pr(a < X ≤ b) = Φ((b−μ)/σ) − Φ((a−μ)/σ),   Φ(−z) = 1 − Φ(z)' },
          { label: 'Continuity Correction', expression: 'Pr(x₁ < X ≤ x₂) ≈ Φ((x₂ + 0.5 − μ)/σ) − Φ((x₁ + 0.5 − μ)/σ)' },
        ],
      },
      {
        id: '16.9.3-5',
        code: '§ 16.9.3–16.9.5',
        title: 'Exponential, Gamma, Chi-Squared & Breit–Wigner',
        explanation:
          'In a Poisson process of rate λ, waiting time to the 1st event follows Exponential γ(λ, 1) (μ = 1/λ, σ² = 1/λ²), and waiting time to the rth event follows Gamma γ(λ, r) (extending to any r > 0 via Γ(r)). Independent gamma variates with the same λ add orders: Σ γ(λ, rᵢ) ∼ γ(λ, Σ rᵢ). Summing squares of n independent standard Gaussians gives χ²ₙ = γ(1/2, n/2); m linear constraints reduce degrees of freedom to n − m. Nuclear resonances follow Breit–Wigner / Cauchy.',
        keyPoints: [
          'Gamma γ(λ, r): f(x) = [λ/Γ(r)] (λx)^{r−1} e^{−λx}, μ = r/λ, σ² = r/λ².',
          'Chi-squared χ²ₙ: μ = n, σ² = 2n; M(t) = (1 − 2t)^{−n/2}.',
          'Breit–Wigner: peak at x₀, FWHM = Γ; symmetric, yet E[X] and all higher moments diverge!',
        ],
        formulas: [
          { label: 'Gamma & Chi-Squared MGFs', expression: 'γ(λ, r): M(t) = [λ/(λ−t)]ʳ;   χ²ₙ: M(t) = (1 − 2t)^{−n/2}' },
          { label: 'Breit–Wigner PDF', expression: 'f(x) = (Γ / 2π) / [(x − x₀)² + (Γ/2)²]' },
        ],
      },
    ],
  },
  {
    id: '16.10',
    number: '16.10',
    category: 'Multivariate & Limit',
    title: 'The Central Limit Theorem',
    shortTitle: 'Central Limit Theorem',
    bookPages: 'pp. 681–683',
    pageStart: 681,
    pageEnd: 683,
    readMinutes: 18,
    summary:
      'States and proves via MGFs why the sample mean Z = (1/n) Σ Xᵢ of n independent random variables converges to a Gaussian distribution as n → ∞.',
    learningObjectives: [
      'State the conditions and conclusions of the Central Limit Theorem for independent RVs.',
      'Compute E[Z] = (1/n) Σ μᵢ and V[Z] = (1/n²) Σ σᵢ² (reducing to σ²/n for i.i.d. RVs).',
      'Understand the MGF Taylor-expansion proof of convergence to exp(½ t²) for standardized sums.',
    ],
    visualizer: 'clt',
    visualizerTitle: 'Central Limit Theorem Live Sampling Simulator',
    subsections: [
      {
        id: '16.10-core',
        code: '§ 16.10',
        title: 'CLT Statement & MGF Convergence Proof',
        explanation:
          'Let Xᵢ (i = 1, …, n) be independent RVs with finite means μᵢ and variances σᵢ². Define the sample mean Z = (1/n) Σ Xᵢ. Shifting to standardized variables Yᵢ = (Xᵢ − μᵢ)/(σᵢ√n) with zero mean and variance 1/n, the sum W = Σ Yᵢ has MGF M_W(t) = Πᵢ M_{Yᵢ}(t). Expanding each M_{Yᵢ}(t) = 1 + t²/(2n) + O(n^{−3/2}) and taking n → ∞ yields M_W(t) → exp(½ t²), the MGF of N(0, 1).',
        keyPoints: [
          'For i.i.d. RVs: sample mean standard error narrows as σ / √n.',
          'Fails if individual variances diverge (e.g., Cauchy / Breit–Wigner averages remain Cauchy!).',
        ],
        formulas: [
          { label: 'CLT Mean & Variance', expression: 'E[Z] = (1/n) Σᵢ μᵢ,   V[Z] = (1/n²) Σᵢ σᵢ²' },
          { label: 'i.i.d. Asymptotic Law', expression: 'Z = X̄ ∼ N(μ, σ²/n)   as n → ∞' },
        ],
        derivationLadder: {
          title: 'Ladder Proof Sketch via MGFs (i.i.d. standardized Yᵢ)',
          rungs: [
            'M_W(t) = ∏ᵢ₌₁ⁿ M_{Yᵢ}(t)          [independent sum multiplies MGFs]',
            '= [1 + 0·t + (t²/2)(1/n) + O(n^{−3/2})]ⁿ   [Taylor expand M_{Yᵢ}(t) around t = 0]',
            '= [1 + t²/(2n) + O(n^{−3/2})]ⁿ',
            '→ exp(½ t²)  as n → ∞              [lim (1 + u/n)ⁿ = e^u, matching N(0, 1)]',
          ],
        },
      },
    ],
  },
  {
    id: '16.11',
    number: '16.11',
    category: 'Multivariate & Limit',
    title: 'Joint, Marginal & Conditional Distributions',
    shortTitle: 'Joint Distributions',
    bookPages: 'pp. 683–685',
    pageStart: 683,
    pageEnd: 685,
    readMinutes: 20,
    summary:
      'Develops discrete and continuous bivariate distributions f(x, y), 2D cumulative functions F(x, y), marginal projections, and conditional distributions f(x | y).',
    learningObjectives: [
      'Normalize bivariate discrete PMFs and continuous PDFs over bounded or unbounded domains.',
      'Extract marginal distributions f_X(x) and f_Y(y) by summing or integrating out the partner variable.',
      'Construct conditional PDFs f(x | y) = f(x, y)/f_Y(y) and verify statistical independence.',
    ],
    visualizer: 'joint-corr',
    visualizerTitle: 'Bivariate Distribution & Correlation Simulator',
    subsections: [
      {
        id: '16.11.1-3',
        code: '§ 16.11.1–16.11.3',
        title: 'Bivariate Distributions, Marginals & Conditionals',
        explanation:
          'A continuous bivariate PDF f(x, y) gives probability f(x, y) dx dy over an infinitesimal rectangle and satisfies ∫∫ f(x, y) dx dy = 1. Its bivariate CDF F(x, y) = Pr(X ≤ x, Y ≤ y) yields rectangular probabilities via alternating corners: F(a₂, b₂) − F(a₁, b₂) − F(a₂, b₁) + F(a₁, b₁). Marginalizing integrates out one variable; conditioning divides by the marginal.',
        keyPoints: [
          'Always check domain boundaries when integrating marginals (e.g., 0 ≤ x ≤ y ≤ 1).',
          'Independence holds iff f(x, y) = f_X(x) f_Y(y), equivalently f(x | y) = f_X(x).',
        ],
        formulas: [
          { label: 'Bivariate Normalization', expression: '∫₋∞^∞ ∫₋∞^∞ f(x, y) dx dy = 1' },
          { label: 'Marginal Distributions', expression: 'f_X(x) = ∫₋∞^∞ f(x, y) dy,   f_Y(y) = ∫₋∞^∞ f(x, y) dx' },
          { label: 'Conditional Distribution', expression: 'f(x | y) = f(x, y) / f_Y(y)' },
        ],
      },
    ],
  },
  {
    id: '16.12',
    number: '16.12',
    category: 'Multivariate & Limit',
    title: 'Properties of Joint Distributions: Covariance & Correlation',
    shortTitle: 'Covariance & Correlation',
    bookPages: 'pp. 685–691',
    pageStart: 685,
    pageEnd: 691,
    readMinutes: 26,
    summary:
      'Covers joint expectations, E[XY] for independent RVs, covariance Cov[X, Y], Pearson correlation r ∈ [−1, +1], covariance/correlation matrices, and multivariate error propagation V_Y = S V_X Sᵀ.',
    learningObjectives: [
      'Compute Cov[X, Y] = E[XY] − μ_X μ_Y and correlation r = Cov[X, Y] / (σ_X σ_Y).',
      'Apply V[aX + bY + c] = a²V[X] + b²V[Y] + 2ab Cov[X, Y] to correlated combinations.',
      'Explain why independence implies r = 0, whereas r = 0 does not imply independence.',
      'Propagate correlated errors using the covariance matrix transformation V_Y = S V_X Sᵀ.',
    ],
    visualizer: 'joint-corr',
    visualizerTitle: 'Covariance & Correlation Matrix Explorer',
    subsections: [
      {
        id: '16.12.1-3',
        code: '§ 16.12.1–16.12.3',
        title: 'Means, Variances, Covariance, Correlation & Matrix Propagation',
        explanation:
          'For independent RVs, E[XY] = E[X]E[Y], making Cov[X, Y] = E[(X − μ_X)(Y − μ_Y)] = E[XY] − μ_X μ_Y vanish. When Y = aX + b, |r| = 1. For general correlated functions f(X, Y), Taylor expansion adds the cross-covariance term 2(∂f/∂X)(∂f/∂Y)Cov[X, Y] to the variance. In n variables, the symmetric positive-definite covariance matrix V has entries Vᵢⱼ = Cov[Xᵢ, Xⱼ], and transforming Y = Y(X) yields V_Y ≈ S V_X Sᵀ.',
        keyPoints: [
          '−1 ≤ r ≤ +1 always; r = +1 (−1) indicates exact positive (negative) linear relation.',
          'Symmetric nonlinear couplings (e.g., Y = (X − μ)² for symmetric X) give r = 0 despite complete dependence.',
          'Diagonal entries Vₖₖ = V[Xₖ] > 0; correlation matrix ρ has ρₖₖ = 1.',
        ],
        formulas: [
          { label: 'Covariance & Correlation', expression: 'Cov[X,Y] = E[XY] − μ_X μ_Y,   r = Cov[X,Y] / (σ_X σ_Y)' },
          { label: 'Correlated Linear Variance', expression: 'V[aX + bY + c] = a²V[X] + b²V[Y] + 2ab Cov[X, Y]' },
          { label: 'Matrix Error Propagation', expression: 'V_Y = S V_X Sᵀ,   Sᵢₖ = ∂Yᵢ / ∂Xₖ |_{μ}' },
        ],
      },
    ],
  },
];
