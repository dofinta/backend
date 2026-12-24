import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { can } from '@/services/permissions';
import type { Permission } from '@/types';

interface CanProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const { role } = useAuth();
  if (!can(role, permission)) return <>{fallback}</>;
  return <>{children}</>;
}

export default Can;
