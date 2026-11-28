import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import Dashboard from './pages/Dashboard';
import FloorPlanPage from './pages/FloorPlanPage';
import ReservationsPage from './pages/ReservationsPage';
import WaitlistPage from './pages/WaitlistPage';
import NewReservationPage from './pages/NewReservationPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tables" element={<FloorPlanPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/waitlist" element={<WaitlistPage />} />
          <Route path="/new-reservation" element={<NewReservationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
