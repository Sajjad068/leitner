import type {
  BoxNumber,
  SessionAnswer,
  SessionHistoryEntry,
  StudySession,
} from '../types';
import {
  isFiniteNumber,
  isNonEmptyString,
  isRecord,
  parseBoxNumber,
} from './guards';

function parseSessionAnswer(value: unknown): SessionAnswer | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.correct !== 'boolean' ||
    typeof value.timedOut !== 'boolean' ||
    !isFiniteNumber(value.answeredAt)
  ) {
    return null;
  }
  return {
    correct: value.correct,
    timedOut: value.timedOut,
    answeredAt: value.answeredAt,
  };
}

function parseHistoryEntry(value: unknown): SessionHistoryEntry | null {
  if (!isRecord(value)) {
    return null;
  }

  const previousBox = parseBoxNumber(value.previousBox);
  const nextBox = parseBoxNumber(value.nextBox);
  const answer = parseSessionAnswer(value.answer);

  if (
    !isNonEmptyString(value.cardId) ||
    !isFiniteNumber(value.previousIndex) ||
    value.previousIndex < 0 ||
    previousBox === null ||
    !isFiniteNumber(value.previousNextReviewAt) ||
    nextBox === null ||
    !isFiniteNumber(value.nextNextReviewAt) ||
    answer === null
  ) {
    return null;
  }

  return {
    cardId: value.cardId,
    previousIndex: value.previousIndex,
    previousBox,
    previousNextReviewAt: value.previousNextReviewAt,
    nextBox,
    nextNextReviewAt: value.nextNextReviewAt,
    answer,
  };
}

export function parseStudySession(
  value: unknown,
  validDeckIds: Set<string>,
  validCardIds: Set<string>,
): StudySession | null {
  if (value === null || !isRecord(value)) {
    return null;
  }

  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.deckId) ||
    !validDeckIds.has(value.deckId) ||
    !Array.isArray(value.cardIds) ||
    !isFiniteNumber(value.currentIndex) ||
    value.currentIndex < 0 ||
    !isRecord(value.initialBoxes) ||
    !isRecord(value.answers) ||
    !isFiniteNumber(value.startedAt) ||
    typeof value.isTimed !== 'boolean' ||
    !Array.isArray(value.history)
  ) {
    return null;
  }

  const cardIds: string[] = [];
  for (const item of value.cardIds) {
    if (!isNonEmptyString(item) || !validCardIds.has(item)) {
      return null;
    }
    cardIds.push(item);
  }

  if (cardIds.length === 0 || value.currentIndex >= cardIds.length) {
    return null;
  }

  const initialBoxes: Record<string, BoxNumber> = {};
  for (const [key, rawBox] of Object.entries(value.initialBoxes)) {
    const parsedBox = parseBoxNumber(rawBox);
    if (parsedBox === null) {
      return null;
    }
    initialBoxes[key] = parsedBox;
  }

  const answers: Record<string, SessionAnswer> = {};
  for (const [key, rawAnswer] of Object.entries(value.answers)) {
    const parsedAnswer = parseSessionAnswer(rawAnswer);
    if (parsedAnswer === null) {
      return null;
    }
    answers[key] = parsedAnswer;
  }

  const history: SessionHistoryEntry[] = [];
  for (const rawEntry of value.history) {
    const parsedEntry = parseHistoryEntry(rawEntry);
    if (parsedEntry === null) {
      return null;
    }
    history.push(parsedEntry);
  }

  return {
    id: value.id,
    deckId: value.deckId,
    cardIds,
    currentIndex: value.currentIndex,
    initialBoxes,
    answers,
    startedAt: value.startedAt,
    isTimed: value.isTimed,
    // Undo/Redo history is intentionally cleared on page reload.
    history: [],
  };
}
