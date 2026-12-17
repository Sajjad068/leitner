import { CLOZE_ERRORS } from '../constants/messages';
import type { Flashcard } from '../types';
import { createFlashcard } from './leitner';

export interface ClozeBlank {
  blankText: string;
  question: string;
  answer: string;
}

export type ClozeParseResult =
  | { ok: true; blanks: ClozeBlank[] }
  | { ok: false; error: string };

interface ClozeSegment {
  type: 'text' | 'blank';
  value: string;
}

const BLANK_PLACEHOLDER = '_____';

/**
 * Parses and validates a cloze template string containing `[[...]]` blanks.
 */
export function parseClozeText(rawText: string): ClozeParseResult {
  if (rawText.trim().length === 0) {
    return { ok: false, error: CLOZE_ERRORS.emptyText };
  }

  const segments: ClozeSegment[] = [];
  let cursor = 0;
  let blankCount = 0;

  while (cursor < rawText.length) {
    const openIndex = rawText.indexOf('[[', cursor);
    const strayCloseIndex = rawText.indexOf(']]', cursor);

    if (strayCloseIndex !== -1 && (openIndex === -1 || strayCloseIndex < openIndex)) {
      return { ok: false, error: CLOZE_ERRORS.strayClosingBracket };
    }

    if (openIndex === -1) {
      segments.push({ type: 'text', value: rawText.slice(cursor) });
      break;
    }

    if (openIndex > cursor) {
      segments.push({ type: 'text', value: rawText.slice(cursor, openIndex) });
    }

    const contentStart = openIndex + 2;
    const closeIndex = rawText.indexOf(']]', contentStart);

    if (closeIndex === -1) {
      return { ok: false, error: CLOZE_ERRORS.unclosedOpeningBracket };
    }

    const nestedOpen = rawText.indexOf('[[', contentStart);
    if (nestedOpen !== -1 && nestedOpen < closeIndex) {
      return { ok: false, error: CLOZE_ERRORS.nestedBrackets };
    }

    const blankText = rawText.slice(contentStart, closeIndex).trim();
    if (blankText.length === 0) {
      return { ok: false, error: CLOZE_ERRORS.emptyBlank };
    }

    segments.push({ type: 'blank', value: blankText });
    blankCount += 1;
    cursor = closeIndex + 2;
  }

  if (blankCount === 0) {
    return {
      ok: false,
      error: CLOZE_ERRORS.noBlanksFound,
    };
  }

  const blanks: ClozeBlank[] = [];

  for (let targetIndex = 0; targetIndex < segments.length; targetIndex += 1) {
    const targetSegment = segments[targetIndex];
    if (!targetSegment || targetSegment.type !== 'blank') {
      continue;
    }

    const question = segments
      .map((segment, index) => {
        if (segment.type === 'text') {
          return segment.value;
        }
        return index === targetIndex ? BLANK_PLACEHOLDER : segment.value;
      })
      .join('');

    blanks.push({
      blankText: targetSegment.value,
      question,
      answer: targetSegment.value,
    });
  }

  return { ok: true, blanks };
}

export interface SyncClozeCardsParams {
  groupId: string;
  deckId: string;
  blanks: ClozeBlank[];
  existingGroupCards: Flashcard[];
  now: number;
  createId: () => string;
}

/**
 * Reconciles a cloze group's flashcards on edit.
 * Preserves box and nextReviewAt for blanks whose text still exists,
 * creates new cards for added blanks, and drops removed blanks.
 */
export function syncClozeGroupCards(params: SyncClozeCardsParams): Flashcard[] {
  const remaining = [...params.existingGroupCards];

  return params.blanks.map((blank) => {
    const matchIndex = remaining.findIndex(
      (card) => (card.clozeBlankText ?? card.answer) === blank.blankText,
    );

    if (matchIndex !== -1) {
      const matched = remaining.splice(matchIndex, 1)[0];
      if (matched) {
        return {
          ...matched,
          question: blank.question,
          answer: blank.answer,
          clozeGroupId: params.groupId,
          clozeBlankText: blank.blankText,
        };
      }
    }

    return createFlashcard({
      id: params.createId(),
      deckId: params.deckId,
      question: blank.question,
      answer: blank.answer,
      now: params.now,
      clozeGroupId: params.groupId,
      clozeBlankText: blank.blankText,
    });
  });
}
