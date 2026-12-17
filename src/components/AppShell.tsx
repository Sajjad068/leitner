import type { ReactNode } from 'react';
import { STORAGE_MESSAGES } from '../constants/messages';

interface AppShellProps {
  children: ReactNode;
  corrupted?: boolean;
  saveError?: boolean;
  onDismissCorrupted?: () => void;
  onDismissSaveError?: () => void;
}

/**
 * Top-level layout wrapper shared across application pages.
 */
export function AppShell({
  children,
  corrupted = false,
  saveError = false,
  onDismissCorrupted,
  onDismissSaveError,
}: AppShellProps) {
  return (
    <main>
      {corrupted && (
        <div role="alert">
          <span>{STORAGE_MESSAGES.corruptedRecovered}</span>
          {onDismissCorrupted && (
            <button type="button" onClick={onDismissCorrupted}>
              بستن
            </button>
          )}
        </div>
      )}
      {saveError && (
        <div role="alert">
          <span>{STORAGE_MESSAGES.saveFailed}</span>
          {onDismissSaveError && (
            <button type="button" onClick={onDismissSaveError}>
              بستن
            </button>
          )}
        </div>
      )}
      {children}
    </main>
  );
}
