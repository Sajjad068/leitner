import type { BoxNumber, ClozeGroup, Deck, Flashcard, Settings } from '../types';
import { getDefaultSettings } from './defaults';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function parseBoxNumber(value: unknown): BoxNumber | null {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  return null;
}

export function parseDeck(value: unknown): Deck | null {
  if (!isRecord(value)) {
    return null;
  }
  if (!isNonEmptyString(value.id) || !isNonEmptyString(value.name)) {
    return null;
  }
  return {
    id: value.id,
    name: value.name.trim(),
  };
}

export function parseFlashcard(value: unknown): Flashcard | null {
  if (!isRecord(value)) {
    return null;
  }

  const box = parseBoxNumber(value.box);
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.deckId) ||
    !isNonEmptyString(value.question) ||
    !isNonEmptyString(value.answer) ||
    box === null ||
    !isFiniteNumber(value.nextReviewAt)
  ) {
    return null;
  }

  const card: Flashcard = {
    id: value.id,
    deckId: value.deckId,
    question: value.question,
    answer: value.answer,
    box,
    nextReviewAt: value.nextReviewAt,
  };

  if (value.clozeGroupId !== undefined) {
    if (!isNonEmptyString(value.clozeGroupId)) {
      return null;
    }
    card.clozeGroupId = value.clozeGroupId;
  }

  if (value.clozeBlankText !== undefined) {
    if (!isNonEmptyString(value.clozeBlankText)) {
      return null;
    }
    card.clozeBlankText = value.clozeBlankText;
  }

  return card;
}

export function parseClozeGroup(value: unknown): ClozeGroup | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.deckId) ||
    !isNonEmptyString(value.rawText)
  ) {
    return null;
  }
  return {
    id: value.id,
    deckId: value.deckId,
    rawText: value.rawText,
  };
}

export function parseSettings(value: unknown): { settings: Settings; valid: boolean } {
  if (!isRecord(value)) {
    return { settings: getDefaultSettings(), valid: false };
  }
  if (typeof value.testMode !== 'boolean' || typeof value.timedMode !== 'boolean') {
    return { settings: getDefaultSettings(), valid: false };
  }
  return {
    settings: {
      testMode: value.testMode,
      timedMode: value.timedMode,
    },
    valid: true,
  };
}
