import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import HotelsPage from '@/pages/HotelsPage';
import RoomsPage from '@/pages/RoomsPage';
import CalendarSourcesPage from '@/pages/CalendarSourcesPage';
import CalendarPage from '@/pages/CalendarPage';
import ConflictsPage from '@/pages/ConflictsPage';
import SettingsPage from '@/pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected app shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="hotels" element={<HotelsPage />} />
          <Route path="rooms" element={<RoomsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="sources" element={<CalendarSourcesPage />} />
          <Route path="conflicts" element={<ConflictsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
