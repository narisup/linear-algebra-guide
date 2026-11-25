export type AccentColor = 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';

export type VisualizerId =
  | 'eigen'
  | 'diagonalization'
  | 'markov'
  | 'argand'
  | 'polar-roots'
  | 'dot-product'
  | 'projection'
  | 'cross-product-3d'
  | 'axiom-tester'
  | 'subspace-sandbox';

export interface VisualizerGuidedProps {
  mode?: 'hook' | 'walkthrough' | 'walkthrough2' | 'sandbox';
  walkthroughStep?: number;
  unitAccent?: AccentColor;
}

export interface MCQOption {
  label: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
}

export interface MCQQuestion {
  id: string;
  prompt: string;
  options: MCQOption[];
  correct: 'A' | 'B' | 'C' | 'D' | 'E';
  hint: string;
  solution: string;
  tag?: string;
  sourceRef?: string;
  unitId?: string;
  isMatlab?: boolean;
}

export interface ClassmateQAItem {
  id: string;
  studentName: string;
  studentInitials: string;
  avatarColor: AccentColor;
  question: string;
  answer: string;
}

export interface HookStage {
  question: string;
  narrative: string;
  takeaway: string;
  visualCaption: string;
}

export interface FormalItem {
  badge: string;
  title: string;
  formalStatement: string;
  math?: string;
  visualTranslation: string;
  bullets?: string[];
}

export interface ExamRadarItem {
  trapTitle: string;
  detail: string;
  isMatlab?: boolean;
}

export interface FormalTheoryStage {
  sourcePdf: string;
  items: FormalItem[];
  examRadar: ExamRadarItem[];
}

export interface WalkthroughStep {
  stepNumber: number;
  title: string;
  narration: string;
  algebra?: string;
  visualCue?: string;
  qa?: ClassmateQAItem;
}

export interface WalkthroughData {
  title: string;
  sourceRef: string;
  difficulty: 'Foundational' | 'Midterm-Caliber';
  problemStatement: string;
  steps: WalkthroughStep[];
  finalSummary: string;
}

export interface LabChallenge {
  id: string;
  title: string;
  instruction: string;
  revealInsight: string;
}

export interface LabStage {
  intro: string;
  challenges: LabChallenge[];
}

export interface LectureData {
  id: string;
  unitId: string;
  numberLabel: string;
  sectionRef: string;
  referencePdf: string;
  title: string;
  bigIdea: string;
  visualizerId: VisualizerId;
  stage1Hook: HookStage;
  stage2Theory: FormalTheoryStage;
  stage3Walkthrough1: WalkthroughData;
  stage4Walkthrough2: WalkthroughData;
  stage5Lab: LabStage;
  quickRecall: MCQQuestion[];
}

export interface CheatSheetCard {
  heading: string;
  points: string[];
  formula?: string;
}

export interface UnitSummaryData {
  unitId: string;
  title: string;
  subtitle: string;
  cheatSheet: CheatSheetCard[];
  mcqs: MCQQuestion[];
}

export interface UnitData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  sections: string;
  accent: AccentColor;
  lectures: LectureData[];
  summary: UnitSummaryData;
}

export type ActiveRoute =
  | { type: 'lecture'; lectureId: string }
  | { type: 'summary'; unitId: string }
  | { type: 'midterm' };
