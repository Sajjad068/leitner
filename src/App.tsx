import { AppShell } from './components/AppShell';
import { useAppData } from './hooks';
import { HomePage } from './pages/HomePage';

export function App() {
  const {
    corrupted,
    saveError,
    dismissCorruptedWarning,
    dismissSaveError,
  } = useAppData();

  return (
    <AppShell
      corrupted={corrupted}
      saveError={saveError}
      onDismissCorrupted={dismissCorruptedWarning}
      onDismissSaveError={dismissSaveError}
    >
      <HomePage />
    </AppShell>
  );
}
