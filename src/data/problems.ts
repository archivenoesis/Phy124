import { TextbookProblem } from '../types/study';

export const TEXTBOOK_PROBLEMS: TextbookProblem[] = [
  {
    number: '16.1',
    topicId: '16.1',
    title: 'Venn Diagrams & De Morgan Proofs',
    statement:
      'By shading or numbering Venn diagrams, determine which relationships are valid and prove valid ones using De Morgan’s laws: (a) ‾(A ∪ B) = Ā ∩ B̄, (e) A − (B ∪ C) = (A − B) ∩ (A − C).',
    hint: 'Rewrite every set difference X − Y as X ∩ Ȳ before applying De Morgan and distributive laws.',
    answerLadder: [
      '(a) Valid directly by De Morgan’s First Law.',
      '(b), (c), (d) Invalid in general.',
      '(e) Valid: A − (B ∪ C) = A ∩ ‾(B ∪ C)',
      '                     = A ∩ (B̄ ∩ C̄)',
      '                     = (A ∩ B̄) ∩ (A ∩ C̄)',
      '                     = (A − B) ∩ (A − C)',
    ],
  },
  {
    number: '16.3',
    topicId: '16.5',
    title: 'Four-Sided Dice Betting Expectation',
    statement:
      'Players roll two unbiased 4-sided dice (faces 1–4) and examine the total x = 2…8. Compute the expected gain [p_x(x² + x) − 16x]/16 under the three betting schemes in Problem 16.3.',
    hint: 'Tabulate p_x/16 = (1, 2, 3, 4, 3, 2, 1)/16 for x = 2…8.',
    answerLadder: [
      '(a) Expected loss of 0.36 euros.',
      '(b) Expected gain of 27/64 ≈ 0.422 euros.',
      '(c) Expected gain of 46/16 = 2.875 euros (guessing 6 each time).',
    ],
  },
  {
    number: '16.5',
    topicId: '16.2',
    title: 'Alternating & Simultaneous Duelists',
    statement:
      'Two duelists A and B take alternate shots with hit probabilities α and β respectively. Find P₁ (A fires first, A wins), P₂ (B fires first, A wins), and P₃ (they fire simultaneously, A hits without being hit).',
    hint: 'For P₁, condition on the first exchange: P₁ = α + (1 − α)(1 − β)P₁. For P₃, A must hit (α) and B must miss (1 − β) on the first round, or both miss and repeat.',
    answerLadder: [
      'P₁ = α + (1 − α)(1 − β) P₁   ⇒   P₁ = α / (α + β − αβ)',
      'P₂ = (1 − β) P₁              ⇒   P₂ = α(1 − β) / (α + β − αβ)',
      'P₃ = α(1 − β) + (1 − α)(1 − β) P₃   ⇒   P₃ = P₂',
    ],
  },
  {
    number: '16.7',
    topicId: '16.2',
    title: 'Three Microchip Suppliers (Bayes Theorem)',
    statement:
      'An electronics firm buys microchips from three suppliers X, Y, Z in proportions 50%, 30%, 20% with defect rates 1%, 1.2%, 0.4%. Given a defective chip, find the probability it came from supplier X.',
    hint: 'Compute relative weights Pr(Supplier) × Pr(Defective | Supplier) and normalize.',
    answerLadder: [
      'Relative defective weights (× 10⁻⁴):',
      '  X: 0.50 × 100 = 50',
      '  Y: 0.30 × 120 = 36',
      '  Z: 0.20 × 40  = 8',
      'Total = 50 + 36 + 8 = 94',
      'Pr(X | Defective) = 50 / 94 = 25 / 47 ≈ 0.5319',
    ],
  },
  {
    number: '16.11',
    topicId: '16.3',
    title: 'Non-Degenerate Triangles from 2N + 1 Rods',
    statement:
      'A set of 2N + 1 rods has integer lengths 1, 2, …, 2N + 1. Three rods are chosen at random. Find the probability they can form a non-degenerate triangle.',
    hint: 'Let the longest rod have length a; count valid pairs (b, c) with b + c > a and b < c < a.',
    answerLadder: [
      'Total selections of 3 rods = (2N + 1)(2N)(2N − 1) / 6',
      'Valid triangles = N(4N + 1)(N − 1) / 6',
      'Pr(triangle) = N(4N + 1)(N − 1) / [(2N + 1)(2N)(2N − 1)]',
    ],
  },
  {
    number: '16.13',
    topicId: '16.5',
    title: 'Call-Box Duration & Stepwise Cost',
    statement:
      'Call duration T has PDF f(t) = 1/2 on 0 ≤ t < 1 and k e^{−2t} on t ≥ 1. A call costs 20p initially plus 20p per subsequent half-minute. Find k, average duration, and how much average cost exceeds a 40p/min flat rate.',
    hint: 'Normalize ∫₀^∞ f(t) dt = 1 to get k = e², then compute E[T] and sum the half-minute intervals.',
    answerLadder: [
      '∫₀¹ (1/2) dt + ∫₁^∞ k e^{−2t} dt = 1/2 + (k/2)e^{−2} = 1   ⇒   k = e²',
      'E[T] = 1 minute   (flat 40p/min cost = 40p)',
      'E[C] = 30 + 20 e²(e − 1) Σ_{n=3}^∞ n e^{−n} = 5(e + 1)/(e − 1) ≈ 50.82 pence',
      'Excess over uniform 40p rate = 10.82 pence',
    ],
  },
  {
    number: '16.19',
    topicId: '16.6',
    title: 'Distance from (1, 0) on the Unit Circle',
    statement:
      'A point P is chosen at random on the circle x² + y² = 1. X denotes the distance of P from (1, 0). Find the mean, variance, and Pr(X > Mean).',
    hint: 'By chord geometry at polar angle θ ∈ (−π, π), X = 2 sin(|θ|/2) with |θ| uniform on [0, π].',
    answerLadder: [
      'E[X] = (1/π) ∫₀^π 2 sin(θ/2) dθ = 4 / π ≈ 1.2732',
      'E[X²] = (1/π) ∫₀^π 4 sin²(θ/2) dθ = 2',
      'V[X] = 2 − 16 / π² ≈ 0.3789',
      'Pr(X > 4/π) = 1 − (2/π) sin⁻¹(2/π) ≈ 0.561',
    ],
  },
  {
    number: '16.23',
    topicId: '16.7',
    title: 'Poisson Clutch of Eggs & Binomial Hatching',
    statement:
      'The number of eggs N in a clutch follows Po(λ), and each egg hatches independently with probability p. Use compound PGFs to find the distribution of hatching chicks.',
    hint: 'Apply Π_S(t) = χ_N(Π_X(t)) with χ_N(t) = exp[λ(t − 1)] and Π_X(t) = (1 − p) + pt.',
    answerLadder: [
      'Π_S(t) = exp[λ (Π_X(t) − 1)]',
      '       = exp[λ ((1 − p + pt) − 1)]',
      '       = exp[λp (t − 1)]',
      'By PGF uniqueness, the number of hatching chicks follows Po(λp)!',
    ],
  },
  {
    number: '16.25',
    topicId: '16.9',
    title: 'EU Kippers Weighing Inspection Schemes',
    statement:
      'Kipper weights are N(0.2000, 0.0100²) kg in cartons of 100. Compare expected fines under: (a) weigh 100, fine €2500 if mean < 0.1975 kg; (b) weigh 25, fine €100 if mean < 0.1980 kg; (c) remove 1-by-1 until one > 0.2000 kg, fine 4n(n−1) euros.',
    hint: 'For (a) and (b), use σ_mean = σ / √n. For (c), use a Geometric distribution with p = q = 1/2.',
    answerLadder: [
      '(a) Z_crit = −2.5   ⇒   Pr = Φ(−2.5) = 0.0062   ⇒   E[Fine] = €15.5',
      '(b) Z_crit = −1.0   ⇒   Pr = Φ(−1.0) = 0.1587   ⇒   E[Fine] = €15.9',
      '(c) E[Fine] = Σ_{n=1}^∞ 4n(n−1)(1/2)ⁿ = €16.0',
    ],
  },
  {
    number: '16.28',
    topicId: '16.8',
    title: 'Stopping When Family Has 2 Boys & 2 Girls',
    statement:
      'A husband and wife decide their family is complete when it includes two boys and two girls. With girl probability p and boy probability q = 1 − p, show the expected family size is 2[1/(pq) − 1 − pq].',
    hint: 'Condition recursively on the count (g, b) of girls and boys and solve E(0, 0) using E(2, 0) = 2/q and E(1, 1) = 1 + p/q + q/p.',
    answerLadder: [
      'E(1, 1) = 1 + p(1/q) + q(1/p) = (1 − pq) / (pq)',
      'E(1, 0) = 1 + p(2/q) + q E(1, 1),   E(0, 1) = 1 + q(2/p) + p E(1, 1)',
      'E(0, 0) = 1 + p E(1, 0) + q E(0, 1)',
      '        = 2 + 2(p³ + q³)/(pq) + 2(1 − pq)',
      '        = 2 [ 1/(pq) − 1 − pq ]',
    ],
  },
  {
    number: '16.30',
    topicId: '16.12',
    title: 'Uncorrelated Yet Dependent Random Variables',
    statement:
      'Discrete X takes values 0, 1, …, N with probabilities pₙ, and Y = (X − μ)². Prove Cov[X, Y] = Σ n³ pₙ − 3μ Σ n² pₙ + 2μ³, and show Cov[X, Y] = 0 when X is uniform on {0, …, N}.',
    hint: 'Expand Cov[X, Y] = E[(X − μ) · ((X − μ)² − V[X])] = E[(X − μ)³].',
    answerLadder: [
      'Cov[X, Y] = E[(X − μ)³]',
      '          = E[X³ − 3μX² + 3μ²X − μ³]',
      '          = E[X³] − 3μ E[X²] + 3μ³ − μ³',
      '          = Σ n³ pₙ − 3μ Σ n² pₙ + 2μ³',
      'When pₙ = 1/(N+1), symmetry around μ = N/2 makes E[(X − μ)³] = 0 ⇒ r = 0 despite dependence!',
    ],
  },
];
