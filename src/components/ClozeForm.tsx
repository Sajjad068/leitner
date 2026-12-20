import { useState } from 'react';
import { parseClozeText } from '../domain/cloze';

interface ClozeFormProps {
  initialRawText?: string;
  submitLabel: string;
  onSubmit: (rawText: string) => string | null;
  onCancel?: () => void;
}

/**
 * Form for creating or editing a cloze group using `[[...]]` blanks.
 */
export function ClozeForm({
  initialRawText = '',
  submitLabel,
  onSubmit,
  onCancel,
}: ClozeFormProps) {
  const [rawText, setRawText] = useState(initialRawText);
  const [error, setError] = useState<string | null>(null);

  const previewResult = rawText.trim().length > 0 ? parseClozeText(rawText) : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = onSubmit(rawText);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    setError(null);
    if (!onCancel) {
      setRawText('');
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="cloze-raw-input">
          متن جای‌خالی
        </label>
        <textarea
          id="cloze-raw-input"
          className="textarea"
          value={rawText}
          onChange={(event) => {
            setRawText(event.target.value);
            if (error !== null) {
              setError(null);
            }
          }}
          placeholder="مثال: پایتخت ایران [[تهران]] و واحد پول آن [[ریال]] است."
        />
        <p className="form-hint">
          هر عبارت داخل [[ ]] یک کارت مستقل می‌سازد. هنگام ویرایش، جعبه و زمان مرور جای‌خالی‌های ثابت حفظ می‌شود.
        </p>
        {previewResult && previewResult.ok && (
          <p className="form-hint">
            تعداد کارت‌های جای‌خالی شناسایی‌شده: {previewResult.blanks.length}
          </p>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="row">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            انصراف
          </button>
        )}
      </div>
    </form>
  );
}
