
export enum ExamType {
  JAMB = 'JAMB',
  WAEC = 'WAEC',
  NECO = 'NECO'
}

export enum SessionMode {
  MOCK = 'MOCK',
  STUDY = 'STUDY',
  OFFLINE = 'OFFLINE',
  BATTLE = 'BATTLE',
  SPELLING_BEE = 'SPELLING_BEE'
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
}

export interface SpellingWord {
  word: string;
  sentence: string;
  hint: string;
}

export interface ExamSession {
  examType: ExamType;
  sessionMode: SessionMode;
  subjects: string[];
  questions: Question[];
  userAnswers: (number | null)[];
  startTime: number;
  endTime?: number;
  opponent?: BattleOpponent;
}

export interface BattleOpponent {
  name: string;
  school: string;
  avatar: string;
  difficulty: number; // 0 to 1
  scoreProgression: number[]; // Simulated progress
}

export interface UserStats {
  coins: number;
  wins: number;
  losses: number;
  streak: number;
  totalCorrect: number;
  subjectMastery: Record<string, number>; // counts correct answers per subject
  achievements: string[]; // IDs of earned badges
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: (stats: UserStats) => boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface LeaderboardEntry {
  name: string;
  school: string;
  wins: number;
  avatar: string;
}

export interface OfflineStorage {
  [subjectId: string]: Question[];
}
