export type BoxNumber = 1 | 2 | 3 | 4 | 5;

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: BoxNumber;
  nextReviewAt: number;
  clozeGroupId?: string;
  clozeBlankText?: string;
}

export interface ClozeGroup {
  id: string;
  deckId: string;
  rawText: string;
}
