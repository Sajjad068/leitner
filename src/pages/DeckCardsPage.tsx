import { useParams } from 'react-router-dom';

export function DeckCardsPage() {
  const { deckId } = useParams();

  return (
    <section className="page-card">
      <h1 className="page-title">کارت‌های مجموعه</h1>
      <p className="page-subtitle">شناسه مجموعه: {deckId ?? 'نامشخص'}</p>
    </section>
  );
}
