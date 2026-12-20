import { Link } from 'react-router-dom';

export interface QuizMistake {
  cardId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
}

interface QuizResultViewProps {
  deckId: string;
  deckName: string;
  correctCount: number;
  mistakes: QuizMistake[];
  onRestart: () => void;
}

/**
 * Displays the final score and list of mistakes after a written quiz.
 */
export function QuizResultView({
  deckId,
  deckName,
  correctCount,
  mistakes,
  onRestart,
}: QuizResultViewProps) {
  return (
    <div className="stack">
      <section className="page-card stack">
        <div>
          <h1 className="page-title">نتیجه آزمون نوشتاری: {deckName}</h1>
          <p className="page-subtitle">
            این آزمون تمرینی است و جعبه و زمان مرور کارت‌ها تغییر نکرده است.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="page-subtitle">پاسخ درست</span>
            <strong className="stat-value">{correctCount}</strong>
          </div>
          <div className="stat-box">
            <span className="page-subtitle">پاسخ غلط</span>
            <strong className="stat-value">{mistakes.length}</strong>
          </div>
        </div>

        <div className="row">
          <button type="button" className="btn btn-primary" onClick={onRestart}>
            آزمون مجدد
          </button>
          <Link to={`/decks/${deckId}`} className="btn">
            بازگشت به مجموعه
          </Link>
        </div>
      </section>

      {mistakes.length > 0 && (
        <section className="page-card stack">
          <h2 className="item-card-title">مرور اشتباهات</h2>
          {mistakes.map((item) => (
            <article key={item.cardId} className="item-card">
              <div>
                <strong>سؤال: </strong>
                <span>{item.question}</span>
              </div>
              <div>
                <strong>پاسخ شما: </strong>
                <span className="form-error">
                  {item.userAnswer.length > 0 ? item.userAnswer : '(خالی)'}
                </span>
              </div>
              <div>
                <strong>جواب درست: </strong>
                <span>{item.correctAnswer}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
