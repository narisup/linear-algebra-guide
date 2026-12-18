export type AccentColor = 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' | 'indigo';

export type ExamBlockId = 'block-1' | 'block-2' | 'block-3';

export type LectureFlowType = 'rules-first' | 'visual-discovery' | 'concrete-discovery';

export type VisualizerId =
  | 'linear-systems'
  | 'matrix-arithmetic'
  | 'matrix-inverses'
  | 'elementary-matrices'
  | 'special-matrices'
  | 'cofactor-expansion'
  | 'eigen'
  | 'diagonalization'
  | 'markov'
  | 'argand'
  | 'polar-roots'
  | 'dot-product'
  | 'projection'
  | 'cross-product-3d'
  | 'axiom-tester'
  | 'subspace-sandbox'
  | 'row-reduction'
  | 'determinant-scaling'
  | 'span-independence-3d'
  | 'basis-coordinates'
  | 'gram-schmidt'
  | 'fundamental-spaces'
  | 'hill-cipher';

export interface VisualizerGuidedProps {
  mode?: 'hook' | 'discovery' | 'walkthrough' | 'walkthrough2' | 'sandbox';
  walkthroughStep?: number;
  unitAccent?: AccentColor;
  lectureId?: string;
}

export interface QuickFormulaItem {
  label: string;
  math: string;
  rule?: string;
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
  difficulty: 'Foundational' | 'Advanced';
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
  antonSectionRef?: string;
  referencePdf: string;
  title: string;
  bigIdea: string;
  flowType: LectureFlowType;
  visualizerId: VisualizerId;
  quickFormulas: QuickFormulaItem[];
  aiStarterPrompts: string[];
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
  blockId?: ExamBlockId;
  unitCategory?: 'core' | 'special';
  unitCode?: string;
  number: number;
  title: string;
  shortTitle: string;
  overviewDescription?: string;
  sections: string;
  accent: AccentColor;
  badgeText?: string;
  summaryTitleOverride?: string;
  hideUnitSummaryInSidebar?: boolean;
  lectures: LectureData[];
  summary: UnitSummaryData;
}

export type ExamSimulatorMode = 'post-midterm' | 'quick-sprint' | 'full-final';

export interface ExamBlockMeta {
  id: ExamBlockId;
  title: string;
  shortTitle: string;
  subtitle: string;
  accent: AccentColor;
  badgeText?: string;
  unitIds: string[];
  summaryUnitId: string;
  summaryLabel: string;
  groupByUnitInSidebar?: boolean;
}

export type DrillModeTab = 'compute' | 'rref' | 'tf';

export type ActiveRoute =
  | { type: 'home' }
  | { type: 'lecture'; lectureId: string }
  | { type: 'summary'; unitId: string }
  | { type: 'missed' }
  | { type: 'practice'; initialUnitIds?: string[] }
  | { type: 'drills'; tab?: DrillModeTab };
