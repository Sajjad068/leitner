import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { STORAGE_MESSAGES } from '../constants/messages';
import { useSharedAppData } from '../hooks';

interface AppShellProps {
  children: ReactNode;
}

/**
 * Top-level responsive layout with navigation and storage alert banners.
 */
export function AppShell({ children }: AppShellProps) {
  const {
    data,
    corrupted,
    saveError,
    dismissCorruptedWarning,
    dismissSaveError,
  } = useSharedAppData();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-brand">
            جعبه لایتنر
          </Link>
          <nav className="app-nav" aria-label="ناوبری اصلی">
            <NavLink to="/" end className="app-nav-link">
              مجموعه‌ها
            </NavLink>
            <NavLink to="/cards" className="app-nav-link">
              همه کارت‌ها
            </NavLink>
            <NavLink to="/study" className="app-nav-link">
              {data.activeSession ? 'ادامه مطالعه' : 'جلسه مطالعه'}
            </NavLink>
            <NavLink to="/settings" className="app-nav-link">
              تنظیمات
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {corrupted && (
          <div className="alert-banner" role="alert">
            <span>{STORAGE_MESSAGES.corruptedRecovered}</span>
            <button type="button" onClick={dismissCorruptedWarning}>
              بستن
            </button>
          </div>
        )}
        {saveError && (
          <div className="alert-banner alert-banner--danger" role="alert">
            <span>{STORAGE_MESSAGES.saveFailed}</span>
            <button type="button" onClick={dismissSaveError}>
              بستن
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
