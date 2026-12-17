import type { Deck } from './deck';
import type { ClozeGroup, Flashcard } from './flashcard';
import type { StudySession } from './session';
import type { Settings } from './settings';

export interface AppData {
  decks: Deck[];
  flashcards: Flashcard[];
  clozeGroups: ClozeGroup[];
  activeSession: StudySession | null;
  settings: Settings;
}

export interface ExportPayload {
  version: 1;
  exportedAt: number;
  decks: Deck[];
  flashcards: Flashcard[];
  clozeGroups: ClozeGroup[];
}
