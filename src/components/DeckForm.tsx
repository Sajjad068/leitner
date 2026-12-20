import { useState } from 'react';

interface DeckFormProps {
  initialName?: string;
  submitLabel: string;
  onSubmit: (name: string) => string | null;
  onCancel?: () => void;
}

/**
 * Reusable form for creating or renaming a deck.
 */
export function DeckForm({
  initialName = '',
  submitLabel,
  onSubmit,
  onCancel,
}: DeckFormProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = onSubmit(name);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    setError(null);
    if (!onCancel) {
      setName('');
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="deck-name-input">
          نام مجموعه
        </label>
        <div className="row">
          <input
            id="deck-name-input"
            className="input"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error !== null) {
                setError(null);
              }
            }}
            placeholder="مثلاً: لغات انگلیسی درس اول"
          />
          <button type="submit" className="btn btn-primary">
            {submitLabel}
          </button>
          {onCancel && (
            <button type="button" className="btn" onClick={onCancel}>
              انصراف
            </button>
          )}
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
