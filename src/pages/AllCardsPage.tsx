import { useState } from 'react';
import { Link } from 'react-router-dom';
import { filterFlashcards } from '../domain/cardFilter';
import type { ReviewStatusFilter } from '../domain/cardFilter';
import { formatReviewStatus } from '../domain/format';
import { isCardDue } from '../domain/leitner';
import { useSharedAppData } from '../hooks';

function parseStatusFilter(value: string): ReviewStatusFilter {
  if (value === 'due' || value === 'not_due') {
    return value;
  }
  return 'all';
}

export function AllCardsPage() {
  const { data } = useSharedAppData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('all');

  const now = Date.now();
  const deckNameById = new Map(data.decks.map((deck) => [deck.id, deck.name]));
  const filteredCards = filterFlashcards(
    data.flashcards,
    query,
    statusFilter,
    now,
  );

  return (
    <div className="stack">
      <section className="page-card stack">
        <div>
          <h1 className="page-title">همه کارت‌ها</h1>
          <p className="page-subtitle">
            نمایش {filteredCards.length} از {data.flashcards.length} کارت
          </p>
        </div>

        <div className="row">
          <div className="field" style={{ flex: '1 1 240px' }}>
            <label className="field-label" htmlFor="cards-search-input">
              جست‌وجو در سؤال یا پاسخ
            </label>
            <input
              id="cards-search-input"
              className="input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="عبارت مورد نظر را بنویسید..."
            />
          </div>

          <div className="field" style={{ flex: '0 1 200px' }}>
            <label className="field-label" htmlFor="cards-status-select">
              وضعیت مرور
            </label>
            <select
              id="cards-status-select"
              className="input"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(parseStatusFilter(event.target.value))
              }
            >
              <option value="all">همه کارت‌ها</option>
              <option value="due">سررسیدشده (آماده مرور)</option>
              <option value="not_due">سررسیدنشده</option>
            </select>
          </div>
        </div>
      </section>

      {data.flashcards.length === 0 ? (
        <div className="empty-state">
          هنوز هیچ کارتی در مجموعه‌ها ثبت نشده است.
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="empty-state">
          کارتی با این جست‌وجو یا فیلتر پیدا نشد.
        </div>
      ) : (
        <section className="grid-list" aria-label="نتایج همه کارت‌ها">
          {filteredCards.map((card) => {
            const due = isCardDue(card, now);
            const deckName = deckNameById.get(card.deckId) ?? 'مجموعه';

            return (
              <article key={card.id} className="item-card">
                <div className="stack">
                  <div className="row">
                    <span className="badge">{deckName}</span>
                    <span className="badge">جعبه {card.box}</span>
                    <span className={due ? 'badge badge-due' : 'badge'}>
                      {formatReviewStatus(card.nextReviewAt, now)}
                    </span>
                    {card.clozeGroupId && (
                      <span className="badge badge-cloze">جای‌خالی</span>
                    )}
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

                <div>
                  <Link to={`/decks/${card.deckId}`} className="btn btn-sm">
                    مشاهده در مجموعه
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
