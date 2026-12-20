import { formatReviewStatus } from '../domain/format';
import { isCardDue } from '../domain/leitner';
import type { Flashcard } from '../types';

interface DeckCardItemProps {
  card: Flashcard;
  now: number;
  onEditRegular: (card: Flashcard) => void;
  onEditClozeGroup: (groupId: string) => void;
  onDelete: (cardId: string) => void;
}

/**
 * Displays a single flashcard summary inside a deck with edit/delete actions.
 */
export function DeckCardItem({
  card,
  now,
  onEditRegular,
  onEditClozeGroup,
  onDelete,
}: DeckCardItemProps) {
  const due = isCardDue(card, now);

  return (
    <article className="item-card">
      <div className="stack">
        <div className="row-between">
          <div className="row">
            <span className="badge">جعبه {card.box}</span>
            <span className={due ? 'badge badge-due' : 'badge'}>
              {formatReviewStatus(card.nextReviewAt, now)}
            </span>
            {card.clozeGroupId && <span className="badge badge-cloze">جای‌خالی</span>}
          </div>
        </div>
        <div>
          <strong>سؤال: </strong>
          <span>{card.question}</span>
        </div>
        <div>
          <strong>پاسخ: </strong>
          <span>{card.answer}</span>
        </div>
      </div>

      <div className="row">
        {card.clozeGroupId ? (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              if (card.clozeGroupId) {
                onEditClozeGroup(card.clozeGroupId);
              }
            }}
          >
            ویرایش متن جای‌خالی
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onEditRegular(card)}
          >
            ویرایش
          </button>
        )}
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(card.id)}
        >
          حذف
        </button>
      </div>
    </article>
  );
}
