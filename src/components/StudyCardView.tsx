import { useState } from 'react';
import type { Flashcard } from '../types';

interface StudyCardViewProps {
  card: Flashcard;
  isSubmitting: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

/**
 * Focused flashcard view: shows question first, reveals answer on demand,
 * and disables repeated clicks while saving.
 */
export function StudyCardView({
  card,
  isSubmitting,
  onAnswer,
}: StudyCardViewProps) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <article
      className={
        showAnswer ? 'study-card study-card--revealed' : 'study-card'
      }
    >
      <div className="stack">
        <div>
          <div className="study-card-label">
            سؤال • جعبه {card.box}
            {card.clozeGroupId ? ' • جای‌خالی' : ''}
          </div>
          <p className="study-card-text">{card.question}</p>
        </div>

        {showAnswer && (
          <div className="study-answer-box">
            <div className="study-card-label">پاسخ</div>
            <p className="study-card-text">{card.answer}</p>
          </div>
        )}
      </div>

      <div className="study-actions">
        {!showAnswer ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAnswer(true)}
            disabled={isSubmitting}
          >
            نمایش پاسخ
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => onAnswer(true)}
              disabled={isSubmitting}
            >
              بلد بودم
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onAnswer(false)}
              disabled={isSubmitting}
            >
              بلد نبودم
            </button>
          </>
        )}
      </div>
    </article>
  );
}
