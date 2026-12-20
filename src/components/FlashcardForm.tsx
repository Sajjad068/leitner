import { useState } from 'react';

interface FlashcardFormProps {
  initialQuestion?: string;
  initialAnswer?: string;
  submitLabel: string;
  onSubmit: (question: string, answer: string) => string | null;
  onCancel?: () => void;
}

/**
 * Form for creating or editing a standard question/answer flashcard.
 */
export function FlashcardForm({
  initialQuestion = '',
  initialAnswer = '',
  submitLabel,
  onSubmit,
  onCancel,
}: FlashcardFormProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState(initialAnswer);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = onSubmit(question, answer);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    setError(null);
    if (!onCancel) {
      setQuestion('');
      setAnswer('');
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="card-question-input">
          سؤال
        </label>
        <textarea
          id="card-question-input"
          className="textarea"
          value={question}
          onChange={(event) => {
            setQuestion(event.target.value);
            if (error !== null) {
              setError(null);
            }
          }}
          placeholder="متن سؤال را بنویسید..."
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="card-answer-input">
          پاسخ
        </label>
        <textarea
          id="card-answer-input"
          className="textarea"
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            if (error !== null) {
              setError(null);
            }
          }}
          placeholder="متن پاسخ را بنویسید..."
        />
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
