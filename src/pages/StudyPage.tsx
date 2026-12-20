import { useParams } from 'react-router-dom';

export function StudyPage() {
  const { deckId } = useParams();

  return (
    <section className="page-card">
      <h1 className="page-title">جلسه مطالعه</h1>
      <p className="page-subtitle">
        {deckId ? `آماده شروع مطالعه مجموعه ${deckId}` : 'انتخاب یا ادامه جلسه مطالعه'}
      </p>
    </section>
  );
}
