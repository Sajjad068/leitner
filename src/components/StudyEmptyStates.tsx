import { Link } from 'react-router-dom';
import { formatReviewStatus } from '../domain/format';
import { getDueCards, getNearestReviewAt } from '../domain/leitner';
import type { Deck, Flashcard, StudySession } from '../types';

interface StudyConflictProps {
  activeSession: StudySession;
  decks: Deck[];
  onContinueExisting: () => void;
  onReplaceSession: () => void;
}

/**
 * Shown when starting a study session while another deck has an active session.
 */
export function StudyConflictView({
  activeSession,
  decks,
  onContinueExisting,
  onReplaceSession,
}: StudyConflictProps) {
  const activeDeck = decks.find((item) => item.id === activeSession.deckId);

  return (
    <section className="page-card stack">
      <h1 className="page-title">جلسه نیمه‌تمام فعال دارید</h1>
      <p className="page-subtitle">
        در حال حاضر یک جلسه نیمه‌تمام برای مجموعه «{activeDeck?.name ?? 'قبلی'}»
        دارید. فقط یک جلسه نیمه‌تمام مجاز است.
      </p>
      <div className="row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onContinueExisting}
        >
          ادامه جلسه قبلی
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onReplaceSession}
        >
          لغو قبلی و شروع جلسه جدید
        </button>
      </div>
    </section>
  );
}

interface StudyIdleProps {
  deckId?: string;
  requestedDeck?: Deck;
  decks: Deck[];
  flashcards: Flashcard[];
}

/**
 * Shown when no active study session is running (either no due cards or deck picker).
 */
export function StudyIdleView({
  deckId,
  requestedDeck,
  decks,
  flashcards,
}: StudyIdleProps) {
  const now = Date.now();

  if (deckId) {
    const nearest = getNearestReviewAt(flashcards, deckId, now);
    return (
      <section className="page-card stack">
        <h1 className="page-title">{requestedDeck?.name}</h1>
        <p className="page-subtitle">
          {nearest !== null
            ? `در حال حاضر کارت سررسیدشده‌ای ندارید. نزدیک‌ترین مرور بعدی: ${formatReviewStatus(nearest, now)}`
            : 'این مجموعه هنوز کارتی برای مطالعه ندارد.'}
        </p>
        <div className="row">
          <Link to={`/decks/${deckId}`} className="btn btn-primary">
            مدیریت کارت‌ها
          </Link>
          <Link to="/" className="btn">
            بازگشت به مجموعه‌ها
          </Link>
        </div>
      </section>
    );
  }

  const decksWithDue = decks.filter(
    (deck) => getDueCards(flashcards, deck.id, now).length > 0,
  );

  return (
    <section className="page-card stack">
      <h1 className="page-title">جلسه مطالعه</h1>
      {decksWithDue.length === 0 ? (
        <p className="page-subtitle">
          در حال حاضر هیچ مجموعه‌ای کارت آماده مرور ندارد.
        </p>
      ) : (
        <div className="stack">
          <p className="page-subtitle">
            یک مجموعه را برای شروع مطالعه انتخاب کنید:
          </p>
          <div className="row">
            {decksWithDue.map((deck) => (
              <Link
                key={deck.id}
                to={`/study/${deck.id}`}
                className="btn btn-primary"
              >
                {deck.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
