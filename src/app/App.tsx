import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './Layout';
import { TodayPage } from '../features/today/TodayPage';
import { LogPage } from '../features/log/LogPage';
import { HistoryPage } from '../features/history/HistoryPage';
import { StatsPage } from '../features/stats/StatsPage';
import { ProfilePage } from '../features/profile/ProfilePage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodayPage />} />
        <Route path="zapis" element={<LogPage />} />
        <Route path="historie" element={<HistoryPage />} />
        <Route path="statistiky" element={<StatsPage />} />
        <Route path="profil" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
