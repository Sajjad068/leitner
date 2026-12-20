import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StudyCardView } from '../components/StudyCardView';
import {
  StudyConflictView,
  StudyIdleView,
} from '../components/StudyEmptyStates';
import { useCardTimer, useSharedAppData, useStudySession } from '../hooks';

export function StudyPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { data } = useSharedAppData();
  const {
    activeSession,
    canUndo,
    canRedo,
    startSessionForDeck,
    submitAnswer,
    undoLastAnswer,
    redoLastAnswer,
    finishEarly,
  } = useStudySession();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestedDeck = deckId
    ? data.decks.find((item) => item.id === deckId)
    : undefined;
  const hasConflict =
    deckId !== undefined &&
    activeSession !== null &&
    activeSession.deckId !== deckId;

  useEffect(() => {
    if (!deckId || !requestedDeck || activeSession !== null) {
      return;
    }
    startSessionForDeck(deckId);
  }, [deckId, requestedDeck, activeSession, startSessionForDeck]);

  const currentCardId = activeSession
    ? activeSession.cardIds[activeSession.currentIndex]
    : undefined;
  const currentCard = currentCardId
    ? data.flashcards.find((card) => card.id === currentCardId)
    : undefined;

  useEffect(() => {
    setIsSubmitting(false);
  }, [activeSession?.id, activeSession?.currentIndex]);

  const handleAnswer = useCallback(
    (isCorrect: boolean, timedOut: boolean) => {
      if (isSubmitting) {
        return;
      }
      setIsSubmitting(true);
      const result = submitAnswer(isCorrect, timedOut);
      if (result.finished && result.summary) {
        navigate('/study/result', { state: result.summary });
      }
    },
    [isSubmitting, navigate, submitAnswer],
  );

  const handleTimeout = useCallback(() => {
    handleAnswer(false, true);
  }, [handleAnswer]);

  const timerEnabled = Boolean(
    activeSession && activeSession.isTimed && currentCard && !hasConflict,
  );
  const timerKey = activeSession
    ? `${activeSession.id}:${activeSession.currentIndex}:${currentCardId ?? ''}`
    : 'idle';
  const { remainingSeconds, isWarning } = useCardTimer(
    timerEnabled,
    timerKey,
    handleTimeout,
  );

  if (deckId && !requestedDeck) {
    return (
      <section className="page-card stack">
        <h1 className="page-title">مجموعه پیدا نشد</h1>
        <p className="page-subtitle">این مجموعه وجود ندارد یا حذف شده است.</p>
        <div>
          <Link to="/" className="btn btn-primary">
            بازگشت به مجموعه‌ها
          </Link>
        </div>
      </section>
    );
  }

  if (hasConflict && activeSession) {
    return (
      <StudyConflictView
        activeSession={activeSession}
        decks={data.decks}
        onContinueExisting={() => navigate('/study')}
        onReplaceSession={() => {
          if (deckId) {
            startSessionForDeck(deckId);
          }
        }}
      />
    );
  }

  if (!activeSession) {
    return (
      <StudyIdleView
        deckId={deckId}
        requestedDeck={requestedDeck}
        decks={data.decks}
        flashcards={data.flashcards}
      />
    );
  }

  if (!currentCard) {
    return (
      <section className="page-card stack">
        <h1 className="page-title">کارت جلسه در دسترس نیست</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            const summary = finishEarly();
            if (summary) {
              navigate('/study/result', { state: summary });
            }
          }}
        >
          پایان جلسه
        </button>
      </section>
    );
  }

  const answeredValues = Object.values(activeSession.answers);
  const correctCount = answeredValues.filter((item) => item.correct).length;
  const wrongCount = answeredValues.length - correctCount;
  const deckName =
    data.decks.find((item) => item.id === activeSession.deckId)?.name ?? 'مجموعه';

  return (
    <div className="study-stage stack">
      <section className="study-meta">
        <div className="row">
          <strong>{deckName}</strong>
          <span className="badge">
            کارت {activeSession.currentIndex + 1} از {activeSession.cardIds.length}
          </span>
          <span className="badge badge-due">درست: {correctCount}</span>
          <span className="badge">غلط: {wrongCount}</span>
        </div>

        <div className="row">
          {!activeSession.isTimed && (
            <>
              <button
                type="button"
                className="btn btn-sm"
                onClick={undoLastAnswer}
                disabled={!canUndo || isSubmitting}
              >
                بازگردانی (Undo)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={redoLastAnswer}
                disabled={!canRedo || isSubmitting}
              >
                اعمال دوباره (Redo)
              </button>
            </>
          )}
          {activeSession.isTimed && (
            <span
              className={
                isWarning ? 'timer-badge timer-badge--warning' : 'timer-badge'
              }
              aria-live="polite"
            >
              زمان باقی‌مانده: {remainingSeconds} ثانیه
            </span>
          )}
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const summary = finishEarly();
              if (summary) {
                navigate('/study/result', { state: summary });
              }
            }}
          >
            پایان زودهنگام
          </button>
        </div>
      </section>

      <StudyCardView
        key={currentCard.id}
        card={currentCard}
        isSubmitting={isSubmitting}
        onAnswer={(isCorrect) => handleAnswer(isCorrect, false)}
      />
    </div>
  );
}
