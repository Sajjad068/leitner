import { useSharedAppData } from '../hooks';

export function AllCardsPage() {
  const { data } = useSharedAppData();

  return (
    <section className="page-card">
      <h1 className="page-title">همه کارت‌ها</h1>
      <p className="page-subtitle">تعداد کل کارت‌ها: {data.flashcards.length}</p>
    </section>
  );
}
