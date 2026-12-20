import { CARD_ERRORS, DECK_ERRORS } from '../constants/messages';
import type { Deck } from '../types';

export type ValidationResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

/**
 * Generates a 5-digit numeric string identifier.
 */
export function generateId(): string {
  return String(Math.floor(10000 + Math.random() * 90000));
}

/**
 * Validates that a deck name is non-empty and unique (case-insensitive).
 */
export function validateDeckName(
  rawName: string,
  existingDecks: Deck[],
  excludeDeckId?: string,
): ValidationResult {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: DECK_ERRORS.emptyName };
  }

  const normalized = trimmed.toLowerCase();
  const isDuplicate = existingDecks.some(
    (deck) =>
      deck.id !== excludeDeckId && deck.name.trim().toLowerCase() === normalized,
  );

  if (isDuplicate) {
    return { ok: false, error: DECK_ERRORS.duplicateName };
  }

  return { ok: true, value: trimmed };
}

/**
 * Validates regular flashcard question and answer fields.
 */
export function validateCardFields(
  rawQuestion: string,
  rawAnswer: string,
): { ok: true; question: string; answer: string } | { ok: false; error: string } {
  const question = rawQuestion.trim();
  if (question.length === 0) {
    return { ok: false, error: CARD_ERRORS.emptyQuestion };
  }

  const answer = rawAnswer.trim();
  if (answer.length === 0) {
    return { ok: false, error: CARD_ERRORS.emptyAnswer };
  }

  return { ok: true, question, answer };
}
