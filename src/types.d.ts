export type ProficiencyLevel = 1 | 2 | 3 | 4 | 5;

export type UserRole = 'administrator' | 'hr_manager' | 'department_manager' | 'employee';

export type Permission =
  | 'dashboard.view'
  | 'employees.view'
  | 'employees.write'
  | 'roles.view'
  | 'roles.write'
  | 'skills.view'
  | 'skills.write'
  | 'assessments.view'
  | 'assessments.write'
  | 'gaps.view'
  | 'gaps.write'
  | 'reports.view'
  | 'team.view'
  | 'team.write'
  | 'activity.view'
  | 'activity.write'
  | 'settings.view'
  | 'settings.write'
  | 'data.seed';

export interface AppUserProfile {
  uid: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  avatarUrl: string | null;
  status: 'active' | 'inactive';
  lastActive: string;
  joinedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  experienceYears: number;
  qualifications: string;
  location?: string;
  status: 'active' | 'inactive' | 'on_leave';
  managerId?: string | null;
  joinedAt: string;
  createdAt: string;
  createdById?: string;
  avatarUrl?: string | null;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  subcategories: string[]; // names
  createdAt: string;
}

export interface Skill {
  id: string;
  name: string;
  categoryId: string;
  subcategory?: string;
  description: string;
  proficiencyScale: string; // e.g. "1-5"
  createdAt: string;
}

export interface EmployeeSkill {
  id: string;
  employeeId: string;
  skillId: string;
  proficiency: ProficiencyLevel;
  certification?: string;
  yearsOfExperience?: number;
  lastAssessedAt?: string;
  notes?: string;
  updatedAt: string;
}

export interface JobRole {
  id: string;
  title: string;
  department: string;
  description: string;
  responsibilities: string;
  status: 'active' | 'draft' | 'archived';
  createdAt: string;
}

export interface RoleRequirement {
  id: string;
  roleId: string;
  skillId: string;
  requiredLevel: ProficiencyLevel;
  priority: 'must_have' | 'nice_to_have';
  notes?: string;
}

export interface Assessment {
  id: string;
  employeeId: string;
  skillId: string;
  assessorId?: string;
  assessedLevel: ProficiencyLevel;
  criteria: string;
  assessmentDate: string;
  notes?: string;
  status: 'draft' | 'completed';
  createdAt: string;
}

export type GapStatus = 'open' | 'in_progress' | 'resolved' | 'deferred';
export type GapPriority = 'high' | 'medium' | 'low';

export interface SkillGap {
  id: string;
  employeeId: string;
  roleId?: string | null;
  skillId: string;
  currentLevel: ProficiencyLevel;
  requiredLevel: ProficiencyLevel;
  gap: number;
  priority: GapPriority;
  status: GapStatus;
  actionPlan?: string;
  dueDate?: string | null;
  ownerId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  userId: string;
  action: string;
  module: string;
  entityId?: string | null;
  details: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  kind: 'employee' | 'assessment' | 'gap' | 'role' | 'system';
  ownerId?: string;
}
