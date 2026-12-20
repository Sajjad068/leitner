import type { Flashcard, StudySession } from '../types';

export interface StudyResultSummary {
  deckId: string;
  deckName: string;
  totalCards: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  successRate: number;
  durationMs: number;
  boxChangedCount: number;
  timedOutCount: number;
  isTimed: boolean;
  endedEarly: boolean;
}

/**
 * Computes end-of-session statistics without mutating session or card data.
 */
export function buildStudyResultSummary(params: {
  session: StudySession;
  deckName: string;
  flashcards: Flashcard[];
  endedAt: number;
  endedEarly: boolean;
}): StudyResultSummary {
  const { session, deckName, flashcards, endedAt, endedEarly } = params;
  const cardById = new Map(flashcards.map((card) => [card.id, card]));

  let correctCount = 0;
  let wrongCount = 0;
  let timedOutCount = 0;
  let boxChangedCount = 0;

  for (const [cardId, answer] of Object.entries(session.answers)) {
    if (answer.correct) {
      correctCount += 1;
    } else {
      wrongCount += 1;
    }

    if (answer.timedOut) {
      timedOutCount += 1;
    }

    const initialBox = session.initialBoxes[cardId];
    const currentCard = cardById.get(cardId);
    if (initialBox !== undefined && currentCard && currentCard.box !== initialBox) {
      boxChangedCount += 1;
    }
  }

  const answeredCount = correctCount + wrongCount;
  const successRate =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return {
    deckId: session.deckId,
    deckName,
    totalCards: session.cardIds.length,
    answeredCount,
    correctCount,
    wrongCount,
    successRate,
    durationMs: Math.max(0, endedAt - session.startedAt),
    boxChangedCount,
    timedOutCount,
    isTimed: session.isTimed,
    endedEarly,
  };
}

/**
 * Formats a duration in milliseconds as `M:SS` or Persian readable text.
 */
export function formatDurationMs(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds} ثانیه`;
  }
  return `${minutes} دقیقه و ${seconds} ثانیه`;
}
