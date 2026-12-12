import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './Layout';
import { TodayPage } from '../features/today/TodayPage';
import { LogPage } from '../features/log/LogPage';
import { HistoryPage } from '../features/history/HistoryPage';
import { ProfilePage } from '../features/profile/ProfilePage';

// The chart library is large; load it only when Stats is opened so the app starts fast.
const StatsPage = lazy(() =>
  import('../features/stats/StatsPage').then((m) => ({ default: m.StatsPage })),
);

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodayPage />} />
        <Route path="zapis" element={<LogPage />} />
        <Route path="historie" element={<HistoryPage />} />
        <Route
          path="statistiky"
          element={
            <Suspense fallback={<p>Načítám statistiky…</p>}>
              <StatsPage />
            </Suspense>
          }
        />
        <Route path="profil" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
