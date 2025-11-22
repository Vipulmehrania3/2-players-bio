export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface GameConfig {
  questionCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export type PlayerId = 'p1' | 'p2';

export type GameStatus = 'setup' | 'loading' | 'playing' | 'round_result' | 'finished';

export interface PlayerState {
  score: number;
  selectedOption: string | null;
  isLocked: boolean; // If they answered wrong in the current round
  lastResult: 'correct' | 'wrong' | null;
}
