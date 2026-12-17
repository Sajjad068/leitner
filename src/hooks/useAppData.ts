import { useCallback, useEffect, useRef, useState } from 'react';
import { loadAppData, saveAppData } from '../storage/storage';
import type { AppData } from '../types';

export interface UseAppDataResult {
  data: AppData;
  corrupted: boolean;
  saveError: boolean;
  dismissCorruptedWarning: () => void;
  dismissSaveError: () => void;
  updateData: (updater: (prev: AppData) => AppData) => void;
  replaceData: (nextData: AppData) => void;
}

/**
 * Manages persisted application state through the storage layer.
 * Should be invoked once at the top-level App/Provider so state stays shared.
 */
export function useAppData(): UseAppDataResult {
  const [initialResult] = useState(() => loadAppData());
  const [data, setData] = useState<AppData>(initialResult.data);
  const [corrupted, setCorrupted] = useState<boolean>(initialResult.corrupted);
  const [saveError, setSaveError] = useState<boolean>(false);
  const lastSavedRef = useRef<AppData>(initialResult.data);

  useEffect(() => {
    if (lastSavedRef.current === data) {
      return;
    }
    lastSavedRef.current = data;
    const saved = saveAppData(data);
    setSaveError(!saved);
  }, [data]);

  const updateData = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => updater(prev));
  }, []);

  const replaceData = useCallback((nextData: AppData) => {
    setData(nextData);
    setCorrupted(false);
    setSaveError(false);
  }, []);

  const dismissCorruptedWarning = useCallback(() => {
    setCorrupted(false);
  }, []);

  const dismissSaveError = useCallback(() => {
    setSaveError(false);
  }, []);

  return {
    data,
    corrupted,
    saveError,
    dismissCorruptedWarning,
    dismissSaveError,
    updateData,
    replaceData,
  };
}
