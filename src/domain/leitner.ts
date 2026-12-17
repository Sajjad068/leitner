import type { BoxNumber, Flashcard } from '../types';

export const BOX_INTERVAL_UNITS: Record<BoxNumber, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
  5: 16,
};

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns the next Leitner box number after answering a card.
 * Correct answers advance up to box 5; wrong answers reset to box 1.
 */
export function getNextBox(currentBox: BoxNumber, isCorrect: boolean): BoxNumber {
  if (!isCorrect) {
    return 1;
  }

  switch (currentBox) {
    case 1:
      return 2;
    case 2:
      return 3;
    case 3:
      return 4;
    case 4:
    case 5:
      return 5;
  }
}

/**
 * Computes the review interval in milliseconds for a given box.
 */
export function getIntervalMs(box: BoxNumber, testMode: boolean): number {
  const unitMs = testMode ? MS_PER_MINUTE : MS_PER_DAY;
  return BOX_INTERVAL_UNITS[box] * unitMs;
}

/**
 * Computes the next review timestamp based on the new box and current time.
 */
export function calculateNextReviewAt(
  box: BoxNumber,
  now: number,
  testMode: boolean,
): number {
  return now + getIntervalMs(box, testMode);
}

/**
 * Returns an updated flashcard after recording a review answer.
 */
export function reviewFlashcard(
  card: Flashcard,
  isCorrect: boolean,
  now: number,
  testMode: boolean,
): Flashcard {
  const nextBox = getNextBox(card.box, isCorrect);
  return {
    ...card,
    box: nextBox,
    nextReviewAt: calculateNextReviewAt(nextBox, now, testMode),
  };
}

/**
 * Checks whether a card is due for review at the given timestamp.
 */
export function isCardDue(card: Flashcard, now: number): boolean {
  return card.nextReviewAt <= now;
}

/**
 * Returns all due cards for a deck sorted from oldest nextReviewAt to newest.
 */
export function getDueCards(
  cards: Flashcard[],
  deckId: string,
  now: number,
): Flashcard[] {
  return cards
    .filter((card) => card.deckId === deckId && isCardDue(card, now))
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

/**
 * Returns the earliest upcoming review timestamp for a deck, or null if none exist.
 */
export function getNearestReviewAt(
  cards: Flashcard[],
  deckId: string,
  now: number,
): number | null {
  let nearest: number | null = null;

  for (const card of cards) {
    if (card.deckId !== deckId || card.nextReviewAt <= now) {
      continue;
    }
    if (nearest === null || card.nextReviewAt < nearest) {
      nearest = card.nextReviewAt;
    }
  }

  return nearest;
}

export interface CreateFlashcardParams {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  now: number;
  clozeGroupId?: string;
  clozeBlankText?: string;
}

/**
 * Creates a new flashcard in box 1, immediately ready for review.
 */
export function createFlashcard(params: CreateFlashcardParams): Flashcard {
  const base: Flashcard = {
    id: params.id,
    deckId: params.deckId,
    question: params.question,
    answer: params.answer,
    box: 1,
    nextReviewAt: params.now,
  };

  if (params.clozeGroupId !== undefined) {
    base.clozeGroupId = params.clozeGroupId;
  }
  if (params.clozeBlankText !== undefined) {
    base.clozeBlankText = params.clozeBlankText;
  }

  return base;
}
