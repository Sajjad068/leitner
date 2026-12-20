import { parseClozeText, syncClozeGroupCards } from '../domain/cloze';
import { createFlashcard } from '../domain/leitner';
import { generateId, validateCardFields } from '../domain/validation';
import { useSharedAppData } from './AppDataContext';
import type { ClozeGroup } from '../types';

/**
 * Encapsulates flashcard and cloze-group CRUD mutations for a single deck.
 */
export function useDeckCardsActions(deckId: string) {
  const { updateData } = useSharedAppData();

  function createRegularCard(rawQuestion: string, rawAnswer: string): string | null {
    const valid = validateCardFields(rawQuestion, rawAnswer);
    if (!valid.ok) {
      return valid.error;
    }

    const card = createFlashcard({
      id: generateId(),
      deckId,
      question: valid.question,
      answer: valid.answer,
      now: Date.now(),
    });

    updateData((prev) => ({
      ...prev,
      flashcards: [...prev.flashcards, card],
    }));
    return null;
  }

  function updateRegularCard(
    cardId: string,
    rawQuestion: string,
    rawAnswer: string,
  ): string | null {
    const valid = validateCardFields(rawQuestion, rawAnswer);
    if (!valid.ok) {
      return valid.error;
    }

    updateData((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((card) =>
        card.id === cardId
          ? { ...card, question: valid.question, answer: valid.answer }
          : card,
      ),
    }));
    return null;
  }

  function createClozeGroup(rawText: string): string | null {
    const parsed = parseClozeText(rawText);
    if (!parsed.ok) {
      return parsed.error;
    }

    const groupId = generateId();
    const newGroup: ClozeGroup = {
      id: groupId,
      deckId,
      rawText: rawText.trim(),
    };
    const newCards = syncClozeGroupCards({
      groupId,
      deckId,
      blanks: parsed.blanks,
      existingGroupCards: [],
      now: Date.now(),
      createId: generateId,
    });

    updateData((prev) => ({
      ...prev,
      clozeGroups: [...prev.clozeGroups, newGroup],
      flashcards: [...prev.flashcards, ...newCards],
    }));
    return null;
  }

  function updateClozeGroup(groupId: string, rawText: string): string | null {
    const parsed = parseClozeText(rawText);
    if (!parsed.ok) {
      return parsed.error;
    }

    updateData((prev) => {
      const existingGroupCards = prev.flashcards.filter(
        (card) => card.clozeGroupId === groupId,
      );
      const syncedCards = syncClozeGroupCards({
        groupId,
        deckId,
        blanks: parsed.blanks,
        existingGroupCards,
        now: Date.now(),
        createId: generateId,
      });
      const otherCards = prev.flashcards.filter(
        (card) => card.clozeGroupId !== groupId,
      );

      return {
        ...prev,
        clozeGroups: prev.clozeGroups.map((group) =>
          group.id === groupId ? { ...group, rawText: rawText.trim() } : group,
        ),
        flashcards: [...otherCards, ...syncedCards],
      };
    });
    return null;
  }

  function deleteCard(cardId: string) {
    updateData((prev) => {
      const nextCards = prev.flashcards.filter((card) => card.id !== cardId);
      const remainingGroupIds = new Set(
        nextCards
          .map((card) => card.clozeGroupId)
          .filter((id): id is string => id !== undefined),
      );
      const nextGroups = prev.clozeGroups.filter((group) =>
        remainingGroupIds.has(group.id),
      );

      let nextSession = prev.activeSession;
      if (nextSession && nextSession.cardIds.includes(cardId)) {
        const filteredIds = nextSession.cardIds.filter((id) => id !== cardId);
        nextSession =
          filteredIds.length === 0 ||
          nextSession.currentIndex >= filteredIds.length
            ? null
            : { ...nextSession, cardIds: filteredIds };
      }

      return {
        ...prev,
        flashcards: nextCards,
        clozeGroups: nextGroups,
        activeSession: nextSession,
      };
    });
  }

  return {
    createRegularCard,
    updateRegularCard,
    createClozeGroup,
    updateClozeGroup,
    deleteCard,
  };
}
