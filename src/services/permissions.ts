import type { Permission, UserRole } from '../types';

export const ROLE_LABELS_EXTENDED: Record<UserRole, string> = {
  administrator: 'Administrator',
  hr_manager: 'HR Manager',
  department_manager: 'Department Manager',
  employee: 'Employee',
};

const ALL_ROLES: UserRole[] = ['administrator', 'hr_manager', 'department_manager', 'employee'];

const PERMISSIONS: Record<Permission, UserRole[]> = {
  'dashboard.view': ALL_ROLES,
  'employees.view': ALL_ROLES,
  'employees.write': ALL_ROLES,
  'roles.view': ALL_ROLES,
  'roles.write': ALL_ROLES,
  'skills.view': ALL_ROLES,
  'skills.write': ALL_ROLES,
  'assessments.view': ALL_ROLES,
  'assessments.write': ALL_ROLES,
  'gaps.view': ALL_ROLES,
  'gaps.write': ALL_ROLES,
  'reports.view': ALL_ROLES,
  'team.view': ALL_ROLES,
  'team.write': ALL_ROLES,
  'activity.view': ALL_ROLES,
  'activity.write': ALL_ROLES,
  'settings.view': ALL_ROLES,
  'settings.write': ALL_ROLES,
  'data.seed': ALL_ROLES,
};

export function can(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return PERMISSIONS[permission]?.includes(role) ?? false;
}

export function canAny(role: UserRole | undefined | null, permissions: Permission[]): boolean {
  return permissions.some((permission) => can(role, permission));
}

export const ROUTE_PERMISSIONS: Record<string, Permission> = {
  '/dashboard': 'dashboard.view',
  '/dashboard/employees': 'employees.view',
  '/dashboard/roles': 'roles.view',
  '/dashboard/skills': 'skills.view',
  '/dashboard/assessments': 'assessments.view',
  '/dashboard/gaps': 'gaps.view',
  '/dashboard/reports': 'reports.view',
  '/dashboard/team': 'team.view',
  '/dashboard/activity': 'activity.view',
  '/dashboard/settings': 'settings.view',
};

export const ROLE_RANK: Record<UserRole, number> = {
  employee: 1,
  department_manager: 2,
  hr_manager: 3,
  administrator: 4,
};
