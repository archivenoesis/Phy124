export type AppTab =
  | 'overview'
  | 'topics'
  | 'examples'
  | 'quizzes'
  | 'mock-exam'
  | 'glossary'
  | 'quick-sheet';

export type VisualizerType =
  | 'venn'
  | 'bayes'
  | 'counting'
  | 'rv-moments'
  | 'transform'
  | 'generating'
  | 'discrete-dist'
  | 'continuous-dist'
  | 'clt'
  | 'joint-corr';

export type ExampleAnimationType =
  | 'urn-draw'
  | 'die-roll'
  | 'card-draw'
  | 'traffic-roads'
  | 'bayes-cohort'
  | 'birthday-sim'
  | 'lighthouse-beam'
  | 'buffon-needle'
  | 'poisson-timeline'
  | 'gaussian-board'
  | 'set-algebra'
  | 'quantum-states'
  | 'exp-area'
  | 'radial-1s'
  | 'strip-calculus'
  | 'gen-func'
  | 'multinomial-draw'
  | 'lottery-match'
  | 'joint-heatmap';

export interface KeyFormula {
  label: string;
  expression: string;
  note?: string;
}

export interface TopicSubsection {
  id: string;
  code: string;
  title: string;
  explanation: string;
  keyPoints: string[];
  formulas: KeyFormula[];
  derivationLadder?: {
    title: string;
    rungs: string[];
  };
  pitfall?: string;
}

export interface Topic {
  id: string;
  number: string;
  category: string;
  title: string;
  shortTitle: string;
  bookPages: string;
  pageStart: number;
  pageEnd: number;
  readMinutes: number;
  summary: string;
  learningObjectives: string[];
  visualizer: VisualizerType;
  visualizerTitle: string;
  subsections: TopicSubsection[];
}

export interface LadderStep {
  title: string;
  detail: string;
  ladderLines: string[];
}

export interface GeneratedExampleInstance {
  problem: string;
  hint: string;
  checkPrompt?: string;
  expectedNumeric?: number;
  tolerance?: number;
  unitOrFormat?: string;
  ladderSteps: LadderStep[];
  finalAnswer: string;
}

export interface WorkedExample {
  id: string;
  topicId: string;
  sourceRef: string;
  title: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Challenge';
  animationType?: ExampleAnimationType;
  defaultParams: Record<string, number>;
  randomizeParams: () => Record<string, number>;
  buildInstance: (params: Record<string, number>) => GeneratedExampleInstance;
}

export interface TextbookProblem {
  number: string;
  topicId: string;
  title: string;
  statement: string;
  hint: string;
  answerLadder: string[];
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  type: 'MCQ' | 'Calculation' | 'Identification';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formulaUsed?: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  symbol?: string;
  topicId: string;
  category:
    | 'Set Theory & Axioms'
    | 'Counting & Physics'
    | 'Distributions'
    | 'Moments & Transforms'
    | 'Multivariate & Limit';
  definition: string;
  formula?: string;
}

export interface MockExamAttempt {
  id: string;
  timestamp: number;
  questionCount: number;
  correctCount: number;
  durationSeconds: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export interface StudyProgress {
  readTopics: string[];
  completedExamples: string[];
  quizAnswers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  mockAttempts: MockExamAttempt[];
}
