import type { AppData, ClozeGroup, Deck, Flashcard } from '../types';
import { getDefaultAppData } from './defaults';
import {
  isRecord,
  parseClozeGroup,
  parseDeck,
  parseFlashcard,
  parseSettings,
} from './guards';
import { parseStudySession } from './sessionParser';

export { getDefaultAppData, getDefaultSettings } from './defaults';
export { createExportPayload, parseImportPayload } from './jsonCodec';
export type { ImportParseResult } from './jsonCodec';

const STORAGE_KEY = 'leitner_box_app_data_v1';
const CORRUPTED_BACKUP_KEY = 'leitner_box_corrupted_backup_v1';

function backupCorruptedRaw(raw: string): void {
  try {
    window.localStorage.setItem(CORRUPTED_BACKUP_KEY, raw);
  } catch {
    // Ignore backup errors if LocalStorage is full or unavailable.
  }
}

export interface LoadAppDataResult {
  data: AppData;
  corrupted: boolean;
}

/**
 * Reads and validates all application data from LocalStorage.
 * Falls back safely on empty, malformed, or partially corrupted data.
 */
export function loadAppData(): LoadAppDataResult {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { data: getDefaultAppData(), corrupted: true };
  }

  if (raw === null || raw.trim().length === 0) {
    return { data: getDefaultAppData(), corrupted: false };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    backupCorruptedRaw(raw);
    return { data: getDefaultAppData(), corrupted: true };
  }

  if (!isRecord(parsed)) {
    backupCorruptedRaw(raw);
    return { data: getDefaultAppData(), corrupted: true };
  }

  let corrupted = false;

  const decks: Deck[] = [];
  const deckIds = new Set<string>();
  if (Array.isArray(parsed.decks)) {
    for (const item of parsed.decks) {
      const deck = parseDeck(item);
      if (deck && !deckIds.has(deck.id)) {
        decks.push(deck);
        deckIds.add(deck.id);
      } else {
        corrupted = true;
      }
    }
  } else if (parsed.decks !== undefined) {
    corrupted = true;
  }

  const flashcards: Flashcard[] = [];
  const cardIds = new Set<string>();
  if (Array.isArray(parsed.flashcards)) {
    for (const item of parsed.flashcards) {
      const card = parseFlashcard(item);
      if (card && deckIds.has(card.deckId) && !cardIds.has(card.id)) {
        flashcards.push(card);
        cardIds.add(card.id);
      } else {
        corrupted = true;
      }
    }
  } else if (parsed.flashcards !== undefined) {
    corrupted = true;
  }

  const clozeGroups: ClozeGroup[] = [];
  const groupIds = new Set<string>();
  if (Array.isArray(parsed.clozeGroups)) {
    for (const item of parsed.clozeGroups) {
      const group = parseClozeGroup(item);
      if (group && deckIds.has(group.deckId) && !groupIds.has(group.id)) {
        clozeGroups.push(group);
        groupIds.add(group.id);
      } else {
        corrupted = true;
      }
    }
  } else if (parsed.clozeGroups !== undefined) {
    corrupted = true;
  }

  let activeSession = null;
  if (parsed.activeSession !== undefined && parsed.activeSession !== null) {
    activeSession = parseStudySession(parsed.activeSession, deckIds, cardIds);
    if (activeSession === null) {
      corrupted = true;
    }
  }

  const settingsResult = parseSettings(parsed.settings);
  if (parsed.settings !== undefined && !settingsResult.valid) {
    corrupted = true;
  }

  if (corrupted) {
    backupCorruptedRaw(raw);
  }

  return {
    data: {
      decks,
      flashcards,
      clozeGroups,
      activeSession,
      settings: settingsResult.settings,
    },
    corrupted,
  };
}

/**
 * Persists application data to LocalStorage.
 */
export function saveAppData(data: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
