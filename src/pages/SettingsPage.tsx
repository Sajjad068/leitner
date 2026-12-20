import { useRef, useState } from 'react';
import { useSharedAppData } from '../hooks';
import { createExportPayload, parseImportPayload } from '../storage/storage';

export function SettingsPage() {
  const { data, updateData, replaceData } = useSharedAppData();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  function handleToggleTestMode(checked: boolean) {
    updateData((prev) => ({
      ...prev,
      settings: { ...prev.settings, testMode: checked },
    }));
  }

  function handleToggleTimedMode(checked: boolean) {
    updateData((prev) => ({
      ...prev,
      settings: { ...prev.settings, timedMode: checked },
    }));
  }

  function handleExportJson() {
    const payload = createExportPayload(data, Date.now());
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'leitner-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    setImportError(null);
    setImportSuccess(null);

    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const result = parseImportPayload(content);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }

      replaceData({
        decks: result.payload.decks,
        flashcards: result.payload.flashcards,
        clozeGroups: result.payload.clozeGroups,
        activeSession: null,
        settings: data.settings,
      });
      setImportSuccess(
        `ورود موفق: ${result.payload.decks.length} مجموعه و ${result.payload.flashcards.length} کارت جایگزین شدند.`,
      );
    } catch {
      setImportError('خواندن فایل انتخاب‌شده ناموفق بود.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="stack">
      <section className="page-card stack">
        <div>
          <h1 className="page-title">تنظیمات مطالعه</h1>
          <p className="page-subtitle">
            رفتار زمان‌بندی مرور و جلسات جدید را تنظیم کنید.
          </p>
        </div>

        <label className="row" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={data.settings.testMode}
            onChange={(event) => handleToggleTestMode(event.target.checked)}
          />
          <span>
            <strong>حالت آزمایشی (دقیقه‌ای):</strong> محاسبه فاصله جعبه‌ها به جای روز بر حسب دقیقه (۱، ۲، ۴، ۸، ۱۶ دقیقه)
          </span>
        </label>

        <label className="row" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={data.settings.timedMode}
            onChange={(event) => handleToggleTimedMode(event.target.checked)}
          />
          <span>
            <strong>حالت زمان‌دار:</strong> محدودیت ۱۵ ثانیه برای پاسخ به هر کارت در جلسات جدید
          </span>
        </label>
      </section>

      <section className="page-card stack">
        <div>
          <h2 className="item-card-title">پشتیبان‌گیری و بازیابی (JSON)</h2>
          <p className="page-subtitle">
            از مجموعه‌ها و کارت‌ها خروجی بگیرید یا یک فایل معتبر را جایگزین داده‌های فعلی کنید.
          </p>
        </div>

        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportJson}
          >
            خروجی JSON
          </button>

          <label className="btn" style={{ cursor: 'pointer' }}>
            ورود JSON
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelected}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {importError && (
          <p className="form-error" role="alert">
            {importError}
          </p>
        )}
        {importSuccess && (
          <p className="badge badge-due" role="status">
            {importSuccess}
          </p>
        )}
      </section>
    </div>
  );
}
