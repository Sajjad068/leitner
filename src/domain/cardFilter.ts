import { isCardDue } from './leitner';
import type { Flashcard } from '../types';

export type ReviewStatusFilter = 'all' | 'due' | 'not_due';

/**
 * Filters flashcards by search query (question or answer, case-insensitive)
 * and review due status without mutating the source list.
 */
export function filterFlashcards(
  flashcards: Flashcard[],
  rawQuery: string,
  statusFilter: ReviewStatusFilter,
  now: number,
): Flashcard[] {
  const query = rawQuery.trim().toLowerCase();

  return flashcards.filter((card) => {
    const due = isCardDue(card, now);

    if (statusFilter === 'due' && !due) {
      return false;
    }
    if (statusFilter === 'not_due' && due) {
      return false;
    }

    if (query.length === 0) {
      return true;
    }

    return (
      card.question.toLowerCase().includes(query) ||
      card.answer.toLowerCase().includes(query)
    );
  });
}
