import { useCallback, useRef, useState } from 'react';
import { getDueCards } from '../domain/leitner';
import {
  applyRedoToSession,
  applyUndoToSession,
  recordSessionAnswer,
} from '../domain/sessionHistory';
import { buildStudyResultSummary } from '../domain/sessionStats';
import type { StudyResultSummary } from '../domain/sessionStats';
import { generateId } from '../domain/validation';
import { useSharedAppData } from './AppDataContext';
import type { BoxNumber, SessionHistoryEntry, StudySession } from '../types';

/**
 * Provides actions for starting, answering, undoing/redoing, and finishing a study session.
 */
export function useStudySession() {
  const { data, updateData } = useSharedAppData();
  const lockedCardKeyRef = useRef<string | null>(null);
  const [redoStack, setRedoStack] = useState<SessionHistoryEntry[]>([]);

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
      setRedoStack([]);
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
      const updated = recordSessionAnswer({
        session,
        flashcards: data.flashcards,
        cardId: currentCardId,
        isCorrect,
        timedOut,
        now,
        testMode: data.settings.testMode,
      });

      setRedoStack([]);

      const isLastCard =
        updated.session.currentIndex >= updated.session.cardIds.length;
      if (isLastCard) {
        const deck = data.decks.find((item) => item.id === session.deckId);
        const summary = buildStudyResultSummary({
          session: updated.session,
          deckName: deck?.name ?? 'مجموعه',
          flashcards: updated.flashcards,
          endedAt: now,
          endedEarly: false,
        });

        updateData((prev) => ({
          ...prev,
          flashcards: updated.flashcards,
          activeSession: null,
        }));
        return { finished: true, summary };
      }

      updateData((prev) => ({
        ...prev,
        flashcards: updated.flashcards,
        activeSession: updated.session,
      }));
      return { finished: false };
    },
    [data.activeSession, data.decks, data.flashcards, data.settings.testMode, updateData],
  );

  const undoLastAnswer = useCallback(() => {
    const session = data.activeSession;
    if (!session) {
      return;
    }
    const result = applyUndoToSession(session, data.flashcards);
    if (!result) {
      return;
    }

    lockedCardKeyRef.current = null;
    setRedoStack((prev) => [...prev, result.entry]);
    updateData((prev) => ({
      ...prev,
      flashcards: result.flashcards,
      activeSession: result.session,
    }));
  }, [data.activeSession, data.flashcards, updateData]);

  const redoLastAnswer = useCallback(() => {
    const session = data.activeSession;
    const lastUndone = redoStack[redoStack.length - 1];
    if (!session || !lastUndone) {
      return;
    }
    const result = applyRedoToSession(session, data.flashcards, lastUndone);
    if (!result) {
      return;
    }

    lockedCardKeyRef.current = null;
    setRedoStack((prev) => prev.slice(0, -1));
    updateData((prev) => ({
      ...prev,
      flashcards: result.flashcards,
      activeSession: result.session,
    }));
  }, [data.activeSession, data.flashcards, redoStack, updateData]);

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
    setRedoStack([]);
    updateData((prev) => ({
      ...prev,
      activeSession: null,
    }));
    return summary;
  }, [data.activeSession, data.decks, data.flashcards, updateData]);

  const canUndo = Boolean(
    data.activeSession &&
      !data.activeSession.isTimed &&
      data.activeSession.history.length > 0,
  );
  const canRedo = Boolean(
    data.activeSession && !data.activeSession.isTimed && redoStack.length > 0,
  );

  return {
    activeSession: data.activeSession,
    canUndo,
    canRedo,
    startSessionForDeck,
    submitAnswer,
    undoLastAnswer,
    redoLastAnswer,
    finishEarly,
  };
}
