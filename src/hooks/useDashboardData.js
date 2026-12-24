import { useEffect, useState } from 'react';
import { store } from '../services/dataStore';

export function useStore() {
  const [, setTick] = useState(0);
  useEffect(() => store.subscribe(() => setTick((t) => t + 1)), []);
  return store.get();
}

export function useDashboardData() {
  const data = useStore();
  return {
    employees: data.employees,
    skillCategories: data.skillCategories,
    skills: data.skills,
    employeeSkills: data.employeeSkills,
    roles: data.roles,
    roleRequirements: data.roleRequirements,
    assessments: data.assessments,
    gaps: data.gaps,
    users: data.users,
    activity: data.activity,
    notifications: data.notifications,
    loading: data.loading,
    syncError: data.syncError,
  };
}
