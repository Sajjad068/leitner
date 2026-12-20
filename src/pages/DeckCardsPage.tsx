import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ClozeForm } from '../components/ClozeForm';
import { DeckCardItem } from '../components/DeckCardItem';
import { FlashcardForm } from '../components/FlashcardForm';
import { isCardDue } from '../domain/leitner';
import { useDeckCardsActions, useSharedAppData } from '../hooks';
import type { ClozeGroup, Flashcard } from '../types';

type CardCreationMode = 'regular' | 'cloze';

export function DeckCardsPage() {
  const { deckId = '' } = useParams();
  const { data } = useSharedAppData();
  const {
    createRegularCard,
    updateRegularCard,
    createClozeGroup,
    updateClozeGroup,
    deleteCard,
  } = useDeckCardsActions(deckId);

  const [mode, setMode] = useState<CardCreationMode>('regular');
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [editingGroup, setEditingGroup] = useState<ClozeGroup | null>(null);

  const deck = data.decks.find((item) => item.id === deckId);
  const now = Date.now();

  if (!deck) {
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

  const deckCards = data.flashcards.filter((card) => card.deckId === deck.id);
  const dueCount = deckCards.filter((card) => isCardDue(card, now)).length;

  return (
    <div className="stack">
      <section className="page-card stack">
        <div className="row-between">
          <div>
            <h1 className="page-title">{deck.name}</h1>
            <div className="row">
              <span className="badge">کل کارت‌ها: {deckCards.length}</span>
              <span className={dueCount > 0 ? 'badge badge-due' : 'badge'}>
                آماده مرور: {dueCount}
              </span>
            </div>
          </div>
          <div className="row">
            <Link to={`/study/${deck.id}`} className="btn btn-primary">
              شروع جلسه مطالعه
            </Link>
            <Link to={`/quiz/${deck.id}`} className="btn">
              آزمون نوشتاری
            </Link>
            <Link to="/" className="btn">
              بازگشت
            </Link>
          </div>
        </div>
      </section>

      {editingCard && (
        <section className="page-card stack">
          <h2 className="item-card-title">ویرایش فلش‌کارت</h2>
          <FlashcardForm
            key={editingCard.id}
            initialQuestion={editingCard.question}
            initialAnswer={editingCard.answer}
            submitLabel="ذخیره تغییرات"
            onSubmit={(question, answer) => {
              const err = updateRegularCard(editingCard.id, question, answer);
              if (err === null) {
                setEditingCard(null);
              }
              return err;
            }}
            onCancel={() => setEditingCard(null)}
          />
        </section>
      )}

      {editingGroup && (
        <section className="page-card stack">
          <h2 className="item-card-title">ویرایش متن جای‌خالی</h2>
          <ClozeForm
            key={editingGroup.id}
            initialRawText={editingGroup.rawText}
            submitLabel="ذخیره جای‌خالی"
            onSubmit={(rawText) => {
              const err = updateClozeGroup(editingGroup.id, rawText);
              if (err === null) {
                setEditingGroup(null);
              }
              return err;
            }}
            onCancel={() => setEditingGroup(null)}
          />
        </section>
      )}

      {!editingCard && !editingGroup && (
        <section className="page-card stack">
          <div className="row">
            <button
              type="button"
              className={mode === 'regular' ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
              onClick={() => setMode('regular')}
            >
              کارت معمولی
            </button>
            <button
              type="button"
              className={mode === 'cloze' ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
              onClick={() => setMode('cloze')}
            >
              کارت جای‌خالی (Cloze)
            </button>
          </div>

          {mode === 'regular' ? (
            <FlashcardForm submitLabel="افزودن کارت" onSubmit={createRegularCard} />
          ) : (
            <ClozeForm submitLabel="ساخت کارت‌های جای‌خالی" onSubmit={createClozeGroup} />
          )}
        </section>
      )}

      {deckCards.length === 0 ? (
        <div className="empty-state">
          این مجموعه هنوز کارتی ندارد. از فرم بالا اولین کارت را بسازید.
        </div>
      ) : (
        <section className="grid-list" aria-label="فهرست کارت‌های مجموعه">
          {deckCards.map((card) => (
            <DeckCardItem
              key={card.id}
              card={card}
              now={now}
              onEditRegular={(target) => {
                setEditingGroup(null);
                setEditingCard(target);
              }}
              onEditClozeGroup={(groupId) => {
                const group = data.clozeGroups.find((item) => item.id === groupId);
                if (group) {
                  setEditingCard(null);
                  setEditingGroup(group);
                }
              }}
              onDelete={deleteCard}
            />
          ))}
        </section>
      )}
    </div>
  );
}
