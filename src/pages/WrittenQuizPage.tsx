import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QuizResultView } from '../components/QuizResultView';
import type { QuizMistake } from '../components/QuizResultView';
import { useSharedAppData } from '../hooks';

export function WrittenQuizPage() {
  const { deckId = '' } = useParams();
  const { data } = useSharedAppData();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<QuizMistake[]>([]);
  const [finished, setFinished] = useState(false);

  const deck = data.decks.find((item) => item.id === deckId);
  const deckCards = data.flashcards.filter((card) => card.deckId === deckId);

  if (!deck) {
    return (
      <section className="page-card stack">
        <h1 className="page-title">مجموعه پیدا نشد</h1>
        <Link to="/" className="btn btn-primary">
          بازگشت به مجموعه‌ها
        </Link>
      </section>
    );
  }

  if (deckCards.length === 0) {
    return (
      <section className="page-card stack">
        <h1 className="page-title">آزمون نوشتاری: {deck.name}</h1>
        <p className="page-subtitle">این مجموعه هنوز کارتی برای آزمون ندارد.</p>
        <div className="row">
          <Link to={`/decks/${deck.id}`} className="btn btn-primary">
            افزودن کارت
          </Link>
          <Link to="/" className="btn">
            بازگشت
          </Link>
        </div>
      </section>
    );
  }

  function handleReset() {
    setCurrentIndex(0);
    setTypedAnswer('');
    setSubmittedResult(null);
    setCorrectCount(0);
    setMistakes([]);
    setFinished(false);
  }

  if (finished) {
    return (
      <QuizResultView
        deckId={deck.id}
        deckName={deck.name}
        correctCount={correctCount}
        mistakes={mistakes}
        onRestart={handleReset}
      />
    );
  }

  const currentCard = deckCards[currentIndex];
  if (!currentCard) {
    return null;
  }

  function handleSubmitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittedResult !== null || !currentCard) {
      return;
    }

    const normalizedUser = typedAnswer.trim();
    const normalizedCorrect = currentCard.answer.trim();
    const isCorrect = normalizedUser === normalizedCorrect;

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setMistakes((prev) => [
        ...prev,
        {
          cardId: currentCard.id,
          question: currentCard.question,
          userAnswer: normalizedUser,
          correctAnswer: normalizedCorrect,
        },
      ]);
    }

    setSubmittedResult({
      isCorrect,
      correctAnswer: currentCard.answer,
    });
  }

  function handleNext() {
    if (currentIndex + 1 >= deckCards.length) {
      setFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setTypedAnswer('');
    setSubmittedResult(null);
  }

  return (
    <div className="study-stage stack">
      <div className="study-meta">
        <strong>آزمون نوشتاری: {deck.name}</strong>
        <span className="badge">
          سؤال {currentIndex + 1} از {deckCards.length}
        </span>
      </div>

      <article className="study-card">
        <div className="stack">
          <div>
            <div className="study-card-label">سؤال</div>
            <p className="study-card-text">{currentCard.question}</p>
          </div>

          <form className="stack" onSubmit={handleSubmitAnswer}>
            <div className="field">
              <label className="field-label" htmlFor="quiz-answer-input">
                پاسخ شما
              </label>
              <input
                id="quiz-answer-input"
                className="input"
                type="text"
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                disabled={submittedResult !== null}
                placeholder="پاسخ را تایپ کنید..."
              />
            </div>

            {submittedResult === null && (
              <div>
                <button type="submit" className="btn btn-primary">
                  ثبت پاسخ
                </button>
              </div>
            )}
          </form>

          {submittedResult !== null && (
            <div className="study-answer-box stack">
              <span
                className={
                  submittedResult.isCorrect ? 'badge badge-due' : 'badge'
                }
              >
                {submittedResult.isCorrect
                  ? 'پاسخ شما درست بود'
                  : 'پاسخ شما نادرست بود'}
              </span>
              <div>
                <strong>جواب درست: </strong>
                <span>{submittedResult.correctAnswer}</span>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNext}
                >
                  {currentIndex + 1 >= deckCards.length
                    ? 'مشاهده نتیجه'
                    : 'سؤال بعدی'}
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
