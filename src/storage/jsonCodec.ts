import { IMPORT_ERRORS } from '../constants/messages';
import type {
  AppData,
  ClozeGroup,
  Deck,
  ExportPayload,
  Flashcard,
} from '../types';
import {
  isFiniteNumber,
  isRecord,
  parseClozeGroup,
  parseDeck,
  parseFlashcard,
} from './guards';

export type ImportParseResult =
  | { ok: true; payload: ExportPayload }
  | { ok: false; error: string };

/**
 * Builds a serializable export payload for decks, flashcards, and cloze groups.
 */
export function createExportPayload(
  data: Pick<AppData, 'decks' | 'flashcards' | 'clozeGroups'>,
  exportedAt: number,
): ExportPayload {
  return {
    version: 1,
    exportedAt,
    decks: data.decks,
    flashcards: data.flashcards,
    clozeGroups: data.clozeGroups,
  };
}

/**
 * Strictly validates an imported JSON string before replacing app data.
 */
export function parseImportPayload(jsonText: string): ImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: IMPORT_ERRORS.invalidJson };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: IMPORT_ERRORS.invalidRoot };
  }

  if (parsed.version !== 1 || !isFiniteNumber(parsed.exportedAt)) {
    return { ok: false, error: IMPORT_ERRORS.unsupportedVersion };
  }

  if (
    !Array.isArray(parsed.decks) ||
    !Array.isArray(parsed.flashcards) ||
    !Array.isArray(parsed.clozeGroups)
  ) {
    return { ok: false, error: IMPORT_ERRORS.missingCollections };
  }

  const decks: Deck[] = [];
  const deckIds = new Set<string>();
  const deckNames = new Set<string>();

  for (const item of parsed.decks) {
    const deck = parseDeck(item);
    if (!deck) {
      return { ok: false, error: IMPORT_ERRORS.invalidDeck };
    }
    const normalizedName = deck.name.toLowerCase();
    if (deckIds.has(deck.id) || deckNames.has(normalizedName)) {
      return { ok: false, error: IMPORT_ERRORS.duplicateDeck };
    }
    decks.push(deck);
    deckIds.add(deck.id);
    deckNames.add(normalizedName);
  }

  const clozeGroups: ClozeGroup[] = [];
  const groupIds = new Set<string>();

  for (const item of parsed.clozeGroups) {
    const group = parseClozeGroup(item);
    if (!group || !deckIds.has(group.deckId) || groupIds.has(group.id)) {
      return { ok: false, error: IMPORT_ERRORS.invalidClozeGroup };
    }
    clozeGroups.push(group);
    groupIds.add(group.id);
  }

  const flashcards: Flashcard[] = [];
  const cardIds = new Set<string>();

  for (const item of parsed.flashcards) {
    const card = parseFlashcard(item);
    if (!card || !deckIds.has(card.deckId) || cardIds.has(card.id)) {
      return { ok: false, error: IMPORT_ERRORS.invalidFlashcard };
    }
    if (card.clozeGroupId !== undefined && !groupIds.has(card.clozeGroupId)) {
      return { ok: false, error: IMPORT_ERRORS.invalidClozeReference };
    }
    flashcards.push(card);
    cardIds.add(card.id);
  }

  return {
    ok: true,
    payload: {
      version: 1,
      exportedAt: parsed.exportedAt,
      decks,
      flashcards,
      clozeGroups,
    },
  };
}
