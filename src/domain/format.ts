/**
 * Formats a future review timestamp into a concise Persian label.
 */
export function formatReviewStatus(nextReviewAt: number, now: number): string {
  const diffMs = nextReviewAt - now;
  if (diffMs <= 0) {
    return 'آماده مرور';
  }

  const totalMinutes = Math.ceil(diffMs / (60 * 1000));
  if (totalMinutes < 60) {
    return `${totalMinutes} دقیقه دیگر`;
  }

  const totalHours = Math.ceil(diffMs / (60 * 60 * 1000));
  if (totalHours < 24) {
    return `${totalHours} ساعت دیگر`;
  }

  const totalDays = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  return `${totalDays} روز دیگر`;
}
