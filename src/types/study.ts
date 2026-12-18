export interface SubjectTheme {
  id: string;
  name: string;
  bgPage: string;
  bgCard: string;
  bgAccentSoft: string;
  inkPrimary: string;
  inkSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentSuccess: string;
  borderColor: string;
}

export interface ComparisonTable {
  title: string;
  columns: string[];
  rows: string[][];
}

export interface MiniCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SummarySection {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  pagesRef: string;
  icon: string;
  tldr: string;
  simpleBullets: {
    heading: string;
    body: string;
  }[];
  memoryHack: {
    title: string;
    content: string;
  };
  examKeywords: string[];
  comparisonTable?: ComparisonTable;
  sourceSpotlight?: {
    title: string;
    quote: string;
    meaning: string;
  };
  miniCheck: MiniCheck;
}

export interface Flashcard {
  id: string;
  sectionId: string;
  category: string;
  front: string;
  back: string;
  tip?: string;
}

export interface QuizQuestion {
  id: string;
  sectionId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  sourceExcerpt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pageRef: string;
}

export interface ExamOpenQuestion {
  id: string;
  sectionId: string;
  points: number;
  prompt: string;
  sourceBox?: {
    title: string;
    text: string;
  };
  hint: string;
  modelAnswer: string;
  rubricPoints: string[];
}

export interface TimelineEvent {
  id: string;
  year: number;
  yearLabel: string;
  title: string;
  summary: string;
  significance: string;
  region: 'אירופה' | 'אפריקה' | 'עולמי';
}

export interface MatchPair {
  id: string;
  term: string;
  match: string;
  category: string;
}

export interface SourceDetectiveItem {
  id: string;
  quote: string;
  clue: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  definition: string;
  exampleOrTip?: string;
  sectionId: string;
  pageRef?: string;
}

export interface StudyTopic {
  id: string;
  title: string;
  shortTitle: string;
  examDate?: string;
  gradeLevel: string;
  textbookRef: string;
  heroTagline: string;
  cheatSheet: {
    title: string;
    points: string[];
  }[];
  sections: SummarySection[];
  glossary: GlossaryEntry[];
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
  openExamQuestions: ExamOpenQuestion[];
  timeline: TimelineEvent[];
  matchPairs: MatchPair[];
  sourceDetective: SourceDetectiveItem[];
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  theme: SubjectTheme;
  topics: StudyTopic[];
  comingSoon?: boolean;
}

export type StudyMode =
  | 'overview'
  | 'summaries'
  | 'flashcards'
  | 'games'
  | 'blitz'
  | 'exam';

export type CardMastery = 'unseen' | 'hard' | 'almost' | 'mastered';

export interface SavedItem {
  id: string;
  kind: 'summary' | 'term';
  title: string;
  content: string;
  meta?: string;
  savedAt: number;
}

export interface TopicProgress {
  completedSections: string[];
  cardMastery: Record<string, CardMastery>;
  blitzBestScore: number;
  blitzAttempts: number;
  answeredQuestions: Record<string, boolean>;
  examBestPercent: number;
  matchBestTimeSec: number | null;
  savedItems: SavedItem[];
  xp: number;
}
