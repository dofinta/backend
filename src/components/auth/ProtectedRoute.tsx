import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingState from '@/components/common/LoadingState';
import { useAuth } from '@/hooks/useAuth';
import { can } from '@/services/permissions';
import type { Permission } from '@/types';

interface ProtectedRouteProps {
  permission?: Permission;
  children?: ReactNode;
}

export default function ProtectedRoute({ permission, children }: ProtectedRouteProps) {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-base">
        <LoadingState label="Checking access..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (permission && !can(role, permission)) return <Navigate to="/unauthorized" replace />;

  return <>{children ?? <Outlet />}</>;
}
