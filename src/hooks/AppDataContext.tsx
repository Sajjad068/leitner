import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useAppData } from './useAppData';
import type { UseAppDataResult } from './useAppData';

const AppDataContext = createContext<UseAppDataResult | null>(null);

interface AppDataProviderProps {
  children: ReactNode;
}

/**
 * Provides a single shared AppData state instance across all pages.
 */
export function AppDataProvider({ children }: AppDataProviderProps) {
  const value = useAppData();
  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

/**
 * Reads the shared AppData context; throws if used outside AppDataProvider.
 */
export function useSharedAppData(): UseAppDataResult {
  const context = useContext(AppDataContext);
  if (context === null) {
    throw new Error('useSharedAppData must be used inside AppDataProvider');
  }
  return context;
}
