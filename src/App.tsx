import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppDataProvider } from './hooks';
import { AllCardsPage } from './pages/AllCardsPage';
import { DeckCardsPage } from './pages/DeckCardsPage';
import { DecksPage } from './pages/DecksPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPage } from './pages/StudyPage';
import { StudyResultPage } from './pages/StudyResultPage';
import { WrittenQuizPage } from './pages/WrittenQuizPage';

export function App() {
  return (
    <AppDataProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<DecksPage />} />
          <Route path="/decks/:deckId" element={<DeckCardsPage />} />
          <Route path="/study" element={<StudyPage />} />
          <Route path="/study/:deckId" element={<StudyPage />} />
          <Route path="/study/result" element={<StudyResultPage />} />
          <Route path="/quiz/:deckId" element={<WrittenQuizPage />} />
          <Route path="/cards" element={<AllCardsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </AppDataProvider>
  );
}
