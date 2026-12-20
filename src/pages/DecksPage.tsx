import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DeckForm } from '../components/DeckForm';
import { isCardDue } from '../domain/leitner';
import { generateId, validateDeckName } from '../domain/validation';
import { useSharedAppData } from '../hooks';
import type { Deck } from '../types';

export function DecksPage() {
  const { data, updateData } = useSharedAppData();
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [deletingDeck, setDeletingDeck] = useState<Deck | null>(null);
  const now = Date.now();

  function handleCreateDeck(rawName: string): string | null {
    const result = validateDeckName(rawName, data.decks);
    if (!result.ok) {
      return result.error;
    }

    const newDeck: Deck = {
      id: generateId(),
      name: result.value,
    };

    updateData((prev) => ({
      ...prev,
      decks: [...prev.decks, newDeck],
    }));

    return null;
  }

  function handleRenameDeck(deckId: string, rawName: string): string | null {
    const result = validateDeckName(rawName, data.decks, deckId);
    if (!result.ok) {
      return result.error;
    }

    updateData((prev) => ({
      ...prev,
      decks: prev.decks.map((deck) =>
        deck.id === deckId ? { ...deck, name: result.value } : deck,
      ),
    }));
    setEditingDeckId(null);
    return null;
  }

  function handleConfirmDelete() {
    if (!deletingDeck) {
      return;
    }
    const targetId = deletingDeck.id;

    updateData((prev) => ({
      ...prev,
      decks: prev.decks.filter((deck) => deck.id !== targetId),
      flashcards: prev.flashcards.filter((card) => card.deckId !== targetId),
      clozeGroups: prev.clozeGroups.filter((group) => group.deckId !== targetId),
      activeSession:
        prev.activeSession?.deckId === targetId ? null : prev.activeSession,
    }));

    if (editingDeckId === targetId) {
      setEditingDeckId(null);
    }
    setDeletingDeck(null);
  }

  return (
    <div className="stack">
      <section className="page-card stack">
        <div>
          <h1 className="page-title">مجموعه‌ها</h1>
          <p className="page-subtitle">
            مجموعه بسازید، فلش‌کارت اضافه کنید و مرور خود را شروع کنید.
          </p>
        </div>
        <DeckForm submitLabel="ساخت مجموعه" onSubmit={handleCreateDeck} />
      </section>

      {data.decks.length === 0 ? (
        <div className="empty-state">
          هنوز هیچ مجموعه‌ای نساخته‌اید. اولین مجموعه را از فرم بالا اضافه کنید.
        </div>
      ) : (
        <section className="grid-list" aria-label="فهرست مجموعه‌ها">
          {data.decks.map((deck) => {
            const deckCards = data.flashcards.filter(
              (card) => card.deckId === deck.id,
            );
            const dueCount = deckCards.filter((card) =>
              isCardDue(card, now),
            ).length;
            const isEditing = editingDeckId === deck.id;

            return (
              <article key={deck.id} className="item-card">
                {isEditing ? (
                  <DeckForm
                    key={deck.id}
                    initialName={deck.name}
                    submitLabel="ذخیره"
                    onSubmit={(name) => handleRenameDeck(deck.id, name)}
                    onCancel={() => setEditingDeckId(null)}
                  />
                ) : (
                  <>
                    <div className="stack">
                      <h2 className="item-card-title">{deck.name}</h2>
                      <div className="row">
                        <span className="badge">کل کارت‌ها: {deckCards.length}</span>
                        <span className={dueCount > 0 ? 'badge badge-due' : 'badge'}>
                          آماده مرور: {dueCount}
                        </span>
                      </div>
                    </div>

                    <div className="row">
                      <Link to={`/decks/${deck.id}`} className="btn btn-sm">
                        کارت‌ها
                      </Link>
                      <Link
                        to={`/study/${deck.id}`}
                        className="btn btn-sm btn-primary"
                      >
                        شروع مطالعه
                      </Link>
                      <Link to={`/quiz/${deck.id}`} className="btn btn-sm">
                        آزمون نوشتاری
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setEditingDeckId(deck.id)}
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => setDeletingDeck(deck)}
                      >
                        حذف
                      </button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </section>
      )}

      {deletingDeck && (
        <ConfirmDialog
          title="حذف مجموعه"
          message={`آیا از حذف مجموعه «${deletingDeck.name}» مطمئن هستید؟ تمام کارت‌ها و جلسه نیمه‌تمام این مجموعه هم حذف می‌شوند.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingDeck(null)}
        />
      )}
    </div>
  );
}
