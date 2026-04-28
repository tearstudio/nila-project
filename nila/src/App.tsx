import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { Toaster } from '@/components/ui/sonner';

// Onboarding views
import LandingPage from '@/views/LandingPage';
import LanguageSelection from '@/views/LanguageSelection';
import RoleSelection from '@/views/RoleSelection';
import CitizenAuth from '@/views/CitizenAuth';
import AuthorityAuth from '@/views/AuthorityAuth';

// Citizen dashboard views
import CitizenDashboard from '@/views/dashboard/CitizenDashboard';
import ReportIssue from '@/views/dashboard/ReportIssue';
import ReviewComplaint from '@/pages/ReviewComplaint';
import { ComplaintProvider } from '@/context/ComplaintContext';
import TrackStatus from '@/views/dashboard/TrackStatus';
import AuthorityContact from '@/views/dashboard/AuthorityContact';
import ProfilePage from '@/views/dashboard/ProfilePage';

// Authority view
import AuthorityDashboard from '@/views/dashboard/AuthorityDashboard';
import ManageComplaint from '@/views/dashboard/ManageComplaint';

// Shared views
import WorkersDirectory from '@/views/dashboard/Workers';

const PrivateRoute = ({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: 'citizen' | 'authority';
}) => {
  const { isAuthenticated, role } = useAppStore();
  if (!isAuthenticated) return <Navigate to="/role-selection" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/role-selection" replace />;
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <ComplaintProvider>
        <Routes>
          {/* Onboarding Flow */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/language" element={<LanguageSelection />} />
          <Route path="/role-selection" element={<RoleSelection />} />
          <Route path="/citizen-login" element={<CitizenAuth />} />
          <Route path="/authority-login" element={<AuthorityAuth />} />

          {/* Protected Citizen Routes */}
          <Route
            path="/dashboard/citizen"
            element={
              <PrivateRoute requiredRole="citizen">
                <CitizenDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/report"
            element={
              <PrivateRoute requiredRole="citizen">
                <ReportIssue />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/review-complaint"
            element={
              <PrivateRoute requiredRole="citizen">
                <ReviewComplaint />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/track-status"
            element={
              <PrivateRoute requiredRole="citizen">
                <TrackStatus />
              </PrivateRoute>
            }
          />

          {/* View 15: Workers Directory (accessible by anyone logged in) */}
          <Route
            path="/dashboard/workers"
            element={
              <PrivateRoute>
                <WorkersDirectory />
              </PrivateRoute>
            }
          />

          {/* Authority Contact (accessible by both roles) */}
          <Route
            path="/dashboard/authority-contact"
            element={
              <PrivateRoute>
                <AuthorityContact />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />

          {/* Protected Authority Routes */}
          <Route
            path="/dashboard/authority"
            element={
              <PrivateRoute requiredRole="authority">
                <AuthorityDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/authority/complaint/:id"
            element={
              <PrivateRoute requiredRole="authority">
                <ManageComplaint />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </ComplaintProvider>
    </BrowserRouter>
  );
}

export default App;
