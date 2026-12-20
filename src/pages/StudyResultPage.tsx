import { Link, useLocation } from 'react-router-dom';
import { formatDurationMs } from '../domain/sessionStats';
import type { StudyResultSummary } from '../domain/sessionStats';
import { isRecord } from '../storage/guards';

function parseStudyResultSummary(value: unknown): StudyResultSummary | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.deckId !== 'string' ||
    typeof value.deckName !== 'string' ||
    typeof value.totalCards !== 'number' ||
    typeof value.answeredCount !== 'number' ||
    typeof value.correctCount !== 'number' ||
    typeof value.wrongCount !== 'number' ||
    typeof value.successRate !== 'number' ||
    typeof value.durationMs !== 'number' ||
    typeof value.boxChangedCount !== 'number' ||
    typeof value.timedOutCount !== 'number' ||
    typeof value.isTimed !== 'boolean' ||
    typeof value.endedEarly !== 'boolean'
  ) {
    return null;
  }

  return {
    deckId: value.deckId,
    deckName: value.deckName,
    totalCards: value.totalCards,
    answeredCount: value.answeredCount,
    correctCount: value.correctCount,
    wrongCount: value.wrongCount,
    successRate: value.successRate,
    durationMs: value.durationMs,
    boxChangedCount: value.boxChangedCount,
    timedOutCount: value.timedOutCount,
    isTimed: value.isTimed,
    endedEarly: value.endedEarly,
  };
}

export function StudyResultPage() {
  const location = useLocation();
  const summary = parseStudyResultSummary(location.state);

  if (!summary) {
    return (
      <section className="page-card stack">
        <h1 className="page-title">نتیجه جلسه</h1>
        <p className="page-subtitle">
          اطلاعاتی برای نمایش وجود ندارد. یک جلسه مطالعه را به پایان برسانید.
        </p>
        <div>
          <Link to="/" className="btn btn-primary">
            بازگشت به مجموعه‌ها
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-card stack">
      <div>
        <h1 className="page-title">نتیجه جلسه: {summary.deckName}</h1>
        <p className="page-subtitle">
          {summary.endedEarly
            ? `جلسه زودهنگام پایان یافت (${summary.answeredCount} از ${summary.totalCards} کارت پاسخ داده شد).`
            : `همه ${summary.totalCards} کارت این جلسه مرور شدند.`}
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <span className="page-subtitle">پاسخ درست</span>
          <strong className="stat-value">{summary.correctCount}</strong>
        </div>
        <div className="stat-box">
          <span className="page-subtitle">پاسخ غلط</span>
          <strong className="stat-value">{summary.wrongCount}</strong>
        </div>
        <div className="stat-box">
          <span className="page-subtitle">درصد موفقیت</span>
          <strong className="stat-value">{summary.successRate}٪</strong>
        </div>
        <div className="stat-box">
          <span className="page-subtitle">مدت جلسه</span>
          <strong className="stat-value">
            {formatDurationMs(summary.durationMs)}
          </strong>
        </div>
        <div className="stat-box">
          <span className="page-subtitle">تغییر جعبه</span>
          <strong className="stat-value">{summary.boxChangedCount}</strong>
        </div>
        {summary.isTimed && (
          <div className="stat-box">
            <span className="page-subtitle">اتمام زمان</span>
            <strong className="stat-value">{summary.timedOutCount}</strong>
          </div>
        )}
      </div>

      <div className="row">
        <Link to={`/decks/${summary.deckId}`} className="btn btn-primary">
          کارت‌های مجموعه
        </Link>
        <Link to="/" className="btn">
          بازگشت به مجموعه‌ها
        </Link>
      </div>
    </section>
  );
}
