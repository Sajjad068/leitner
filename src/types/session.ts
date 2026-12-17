import type { BoxNumber } from './flashcard';

export interface SessionAnswer {
  correct: boolean;
  timedOut: boolean;
  answeredAt: number;
}

export interface SessionHistoryEntry {
  cardId: string;
  previousIndex: number;
  previousBox: BoxNumber;
  previousNextReviewAt: number;
  nextBox: BoxNumber;
  nextNextReviewAt: number;
  answer: SessionAnswer;
}

export interface StudySession {
  id: string;
  deckId: string;
  cardIds: string[];
  currentIndex: number;
  initialBoxes: Record<string, BoxNumber>;
  answers: Record<string, SessionAnswer>;
  startedAt: number;
  isTimed: boolean;
  history: SessionHistoryEntry[];
}
