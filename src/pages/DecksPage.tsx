import { useSharedAppData } from '../hooks';

export function DecksPage() {
  const { data } = useSharedAppData();

  return (
    <section className="page-card">
      <h1 className="page-title">مجموعه‌ها</h1>
      <p className="page-subtitle">
        تعداد مجموعه‌های ثبت‌شده: {data.decks.length}
      </p>
    </section>
  );
}
