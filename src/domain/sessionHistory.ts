import type { Flashcard, SessionHistoryEntry, StudySession } from '../types';
import { reviewFlashcard } from './leitner';

export interface UndoRedoResult {
  flashcards: Flashcard[];
  session: StudySession;
  entry: SessionHistoryEntry;
}

/**
 * Applies an answer to the current card in a study session and records history.
 */
export function recordSessionAnswer(params: {
  session: StudySession;
  flashcards: Flashcard[];
  cardId: string;
  isCorrect: boolean;
  timedOut: boolean;
  now: number;
  testMode: boolean;
}): { flashcards: Flashcard[]; session: StudySession } {
  const { session, flashcards, cardId, isCorrect, timedOut, now, testMode } = params;
  const targetCard = flashcards.find((card) => card.id === cardId);

  if (!targetCard) {
    return { flashcards, session };
  }

  const reviewedCard = reviewFlashcard(targetCard, isCorrect, now, testMode);
  const updatedFlashcards = flashcards.map((card) =>
    card.id === cardId ? reviewedCard : card,
  );
  const answer = {
    correct: isCorrect,
    timedOut,
    answeredAt: now,
  };

  return {
    flashcards: updatedFlashcards,
    session: {
      ...session,
      currentIndex: session.currentIndex + 1,
      answers: {
        ...session.answers,
        [cardId]: answer,
      },
      history: [
        ...session.history,
        {
          cardId,
          previousIndex: session.currentIndex,
          previousBox: targetCard.box,
          previousNextReviewAt: targetCard.nextReviewAt,
          nextBox: reviewedCard.box,
          nextNextReviewAt: reviewedCard.nextReviewAt,
          answer,
        },
      ],
    },
  };
}

/**
 * Reverts the latest recorded answer in a non-timed study session.
 */
export function applyUndoToSession(
  session: StudySession,
  flashcards: Flashcard[],
): UndoRedoResult | null {
  if (session.isTimed || session.history.length === 0) {
    return null;
  }

  const lastEntry = session.history[session.history.length - 1];
  if (!lastEntry) {
    return null;
  }

  const nextHistory = session.history.slice(0, -1);
  const nextAnswers = Object.fromEntries(
    Object.entries(session.answers).filter(([id]) => id !== lastEntry.cardId),
  );

  const nextFlashcards = flashcards.map((card) =>
    card.id === lastEntry.cardId
      ? {
          ...card,
          box: lastEntry.previousBox,
          nextReviewAt: lastEntry.previousNextReviewAt,
        }
      : card,
  );

  return {
    flashcards: nextFlashcards,
    session: {
      ...session,
      currentIndex: lastEntry.previousIndex,
      answers: nextAnswers,
      history: nextHistory,
    },
    entry: lastEntry,
  };
}

/**
 * Re-applies a previously undone answer in a non-timed study session.
 */
export function applyRedoToSession(
  session: StudySession,
  flashcards: Flashcard[],
  entry: SessionHistoryEntry,
): { flashcards: Flashcard[]; session: StudySession } | null {
  if (session.isTimed) {
    return null;
  }

  const nextFlashcards = flashcards.map((card) =>
    card.id === entry.cardId
      ? {
          ...card,
          box: entry.nextBox,
          nextReviewAt: entry.nextNextReviewAt,
        }
      : card,
  );

  return {
    flashcards: nextFlashcards,
    session: {
      ...session,
      currentIndex: entry.previousIndex + 1,
      answers: {
        ...session.answers,
        [entry.cardId]: entry.answer,
      },
      history: [...session.history, entry],
    },
  };
}
