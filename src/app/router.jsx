import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './providers/AuthProvider';

import LandingPage from '../pages/public/LandingPage';
import AboutPage from '../pages/public/AboutPage';
import AccessDeniedPage from '../pages/public/AccessDeniedPage';
import NotFoundPage from '../pages/public/NotFoundPage';

import LoginPage from '../pages/auth/LoginPage';
import SignupPage from '../pages/auth/SignupPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

import DriverLayout from '../components/layout/DriverLayout';
import AdminLayout from '../components/layout/AdminLayout';

import DriverOverview from '../pages/driver/DriverOverview';
import LiveDetection from '../pages/driver/LiveDetection';
import HazardMap from '../pages/driver/HazardMap';
import RoutePlanner from '../pages/driver/RoutePlanner';
import AlertHistory from '../pages/driver/AlertHistory';
import MyReports from '../pages/driver/MyReports';
import DriverSettings from '../pages/driver/DriverSettings';

import AdminOverview from '../pages/admin/AdminOverview';
import HazardManagement from '../pages/admin/HazardManagement';
import LiveMonitoring from '../pages/admin/LiveMonitoring';
import GeographicAnalytics from '../pages/admin/GeographicAnalytics';
import UserManagement from '../pages/admin/UserManagement';
import ReportsExports from '../pages/admin/ReportsExports';
import SystemSettings from '../pages/admin/SystemSettings';

function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (user.role !== role) {
    return <Navigate to="/403" replace />;
  }
  return children;
}

function GuestOnly({ children }) {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/driver'} replace />;
  }
  return children;
}

export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />

      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />

      <Route path="/403" element={<AccessDeniedPage />} />

      <Route
        path="/driver"
        element={
          <RequireRole role="driver">
            <DriverLayout />
          </RequireRole>
        }
      >
        <Route index element={<DriverOverview />} />
        <Route path="detection" element={<LiveDetection />} />
        <Route path="hazards" element={<HazardMap />} />
        <Route path="route-planner" element={<RoutePlanner />} />
        <Route path="alerts" element={<AlertHistory />} />
        <Route path="reports" element={<MyReports />} />
        <Route path="settings" element={<DriverSettings />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="hazards" element={<HazardManagement />} />
        <Route path="monitoring" element={<LiveMonitoring />} />
        <Route path="analytics" element={<GeographicAnalytics />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="reports" element={<ReportsExports />} />
        <Route path="settings" element={<SystemSettings />} />
      </Route>

      <Route path="/detection" element={<Navigate to="/driver/detection" replace />} />
      <Route path="/hazards" element={<Navigate to="/driver/hazards" replace />} />
      <Route path="/route-planner" element={<Navigate to="/driver/route-planner" replace />} />
      <Route path="/alerts" element={<Navigate to="/driver/alerts" replace />} />
      <Route path="/reports" element={<Navigate to="/driver/reports" replace />} />
      <Route path="/settings" element={<Navigate to="/driver/settings" replace />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
