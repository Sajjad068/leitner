import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="page-card">
      <h1 className="page-title">صفحه پیدا نشد</h1>
      <p className="page-subtitle">
        مسیر مورد نظر وجود ندارد. <Link to="/">بازگشت به مجموعه‌ها</Link>
      </p>
    </section>
  );
}
