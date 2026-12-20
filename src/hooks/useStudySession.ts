import { useCallback, useRef } from 'react';
import { getDueCards, reviewFlashcard } from '../domain/leitner';
import { buildStudyResultSummary } from '../domain/sessionStats';
import type { StudyResultSummary } from '../domain/sessionStats';
import { generateId } from '../domain/validation';
import { useSharedAppData } from './AppDataContext';
import type { BoxNumber, Flashcard, StudySession } from '../types';

/**
 * Provides actions for starting, answering, and finishing a Leitner study session.
 */
export function useStudySession() {
  const { data, updateData } = useSharedAppData();
  const lockedCardKeyRef = useRef<string | null>(null);

  const startSessionForDeck = useCallback(
    (deckId: string): boolean => {
      const now = Date.now();
      const dueCards = getDueCards(data.flashcards, deckId, now);
      if (dueCards.length === 0) {
        return false;
      }

      const initialBoxes: Record<string, BoxNumber> = {};
      for (const card of dueCards) {
        initialBoxes[card.id] = card.box;
      }

      const newSession: StudySession = {
        id: generateId(),
        deckId,
        cardIds: dueCards.map((card) => card.id),
        currentIndex: 0,
        initialBoxes,
        answers: {},
        startedAt: now,
        isTimed: data.settings.timedMode,
        history: [],
      };

      lockedCardKeyRef.current = null;
      updateData((prev) => ({
        ...prev,
        activeSession: newSession,
      }));
      return true;
    },
    [data.flashcards, data.settings.timedMode, updateData],
  );

  const submitAnswer = useCallback(
    (
      isCorrect: boolean,
      timedOut: boolean,
    ): { finished: boolean; summary?: StudyResultSummary } => {
      const session = data.activeSession;
      if (!session) {
        return { finished: false };
      }

      const currentCardId = session.cardIds[session.currentIndex];
      if (!currentCardId) {
        return { finished: false };
      }

      const lockKey = `${session.id}:${session.currentIndex}:${currentCardId}`;
      if (lockedCardKeyRef.current === lockKey) {
        return { finished: false };
      }
      lockedCardKeyRef.current = lockKey;

      const now = Date.now();
      let updatedFlashcards: Flashcard[] = data.flashcards;
      let nextSession: StudySession = session;

      const targetCard = data.flashcards.find((card) => card.id === currentCardId);
      if (targetCard) {
        const reviewedCard = reviewFlashcard(
          targetCard,
          isCorrect,
          now,
          data.settings.testMode,
        );
        updatedFlashcards = data.flashcards.map((card) =>
          card.id === currentCardId ? reviewedCard : card,
        );

        const answer = {
          correct: isCorrect,
          timedOut,
          answeredAt: now,
        };

        nextSession = {
          ...session,
          currentIndex: session.currentIndex + 1,
          answers: {
            ...session.answers,
            [currentCardId]: answer,
          },
          history: [
            ...session.history,
            {
              cardId: currentCardId,
              previousIndex: session.currentIndex,
              previousBox: targetCard.box,
              previousNextReviewAt: targetCard.nextReviewAt,
              nextBox: reviewedCard.box,
              nextNextReviewAt: reviewedCard.nextReviewAt,
              answer,
            },
          ],
        };
      }

      const isLastCard = nextSession.currentIndex >= nextSession.cardIds.length;
      if (isLastCard) {
        const deck = data.decks.find((item) => item.id === session.deckId);
        const summary = buildStudyResultSummary({
          session: nextSession,
          deckName: deck?.name ?? 'مجموعه',
          flashcards: updatedFlashcards,
          endedAt: now,
          endedEarly: false,
        });

        updateData((prev) => ({
          ...prev,
          flashcards: updatedFlashcards,
          activeSession: null,
        }));
        return { finished: true, summary };
      }

      updateData((prev) => ({
        ...prev,
        flashcards: updatedFlashcards,
        activeSession: nextSession,
      }));
      return { finished: false };
    },
    [data.activeSession, data.decks, data.flashcards, data.settings.testMode, updateData],
  );

  const finishEarly = useCallback((): StudyResultSummary | null => {
    const session = data.activeSession;
    if (!session) {
      return null;
    }

    const deck = data.decks.find((item) => item.id === session.deckId);
    const summary = buildStudyResultSummary({
      session,
      deckName: deck?.name ?? 'مجموعه',
      flashcards: data.flashcards,
      endedAt: Date.now(),
      endedEarly: true,
    });

    lockedCardKeyRef.current = null;
    updateData((prev) => ({
      ...prev,
      activeSession: null,
    }));
    return summary;
  }, [data.activeSession, data.decks, data.flashcards, updateData]);

  return {
    activeSession: data.activeSession,
    startSessionForDeck,
    submitAnswer,
    finishEarly,
  };
}
