import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import { ToastProvider } from '@/hooks/useToast';
import DashboardOverview from '@/pages/DashboardOverview';
import LoginPage from '@/pages/LoginPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import UnauthorizedPage from '@/pages/UnauthorizedPage';
import EmployeesPage from '@/pages/EmployeesPage';
import EmployeeDetailsPage from '@/pages/EmployeeDetailsPage';
import RolesPage from '@/pages/RolesPage';
import RoleDetailsPage from '@/pages/RoleDetailsPage';
import SkillsPage from '@/pages/SkillsPage';
import AssessmentsPage from '@/pages/AssessmentsPage';
import GapsPage from '@/pages/GapsPage';
import ReportsPage from '@/pages/ReportsPage';
import TeamPage from '@/pages/TeamPage';
import ActivityPage from '@/pages/ActivityPage';
import SettingsPage from '@/pages/SettingsPage';
import NotFoundPage from '@/pages/NotFoundPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-base" />;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<ProtectedRoute permission="dashboard.view"><DashboardOverview /></ProtectedRoute>} />
              <Route path="employees" element={<ProtectedRoute permission="employees.view"><EmployeesPage /></ProtectedRoute>} />
              <Route path="employees/:employeeId" element={<ProtectedRoute permission="employees.view"><EmployeeDetailsPage /></ProtectedRoute>} />
              <Route path="roles" element={<ProtectedRoute permission="roles.view"><RolesPage /></ProtectedRoute>} />
              <Route path="roles/:roleId" element={<ProtectedRoute permission="roles.view"><RoleDetailsPage /></ProtectedRoute>} />
              <Route path="skills" element={<ProtectedRoute permission="skills.view"><SkillsPage /></ProtectedRoute>} />
              <Route path="assessments" element={<ProtectedRoute permission="assessments.view"><AssessmentsPage /></ProtectedRoute>} />
              <Route path="gaps" element={<ProtectedRoute permission="gaps.view"><GapsPage /></ProtectedRoute>} />
              <Route path="reports" element={<ProtectedRoute permission="reports.view"><ReportsPage /></ProtectedRoute>} />
              <Route path="team" element={<ProtectedRoute permission="team.view"><TeamPage /></ProtectedRoute>} />
              <Route path="activity" element={<ProtectedRoute permission="activity.view"><ActivityPage /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute permission="settings.view"><SettingsPage /></ProtectedRoute>} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
