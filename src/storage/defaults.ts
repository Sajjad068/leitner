import type { AppData, Settings } from '../types';

export function getDefaultSettings(): Settings {
  return {
    testMode: false,
    timedMode: false,
  };
}

export function getDefaultAppData(): AppData {
  return {
    decks: [],
    flashcards: [],
    clozeGroups: [],
    activeSession: null,
    settings: getDefaultSettings(),
  };
}
