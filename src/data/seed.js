export const seedUsers = [
  { id: 'u-001', name: 'Elena Vasquez', email: 'elena@dofinta.com', role: 'administrator', department: 'People Operations', avatarUrl: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop', status: 'active', lastActive: '2026-12-18T09:12:00Z', joinedAt: '2025-01-10' },
  { id: 'u-002', name: 'Marcus Chen', email: 'marcus@dofinta.com', role: 'hr_manager', department: 'Human Resources', avatarUrl: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop', status: 'active', lastActive: '2026-12-18T08:47:00Z', joinedAt: '2025-02-14' },
  { id: 'u-003', name: 'Priya Nair', email: 'priya@dofinta.com', role: 'department_manager', department: 'Engineering', avatarUrl: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop', status: 'active', lastActive: '2026-12-18T07:55:00Z', joinedAt: '2025-03-03' },
  { id: 'u-004', name: 'James Okafor', email: 'james@dofinta.com', role: 'employee', department: 'Engineering', avatarUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop', status: 'active', lastActive: '2026-12-17T16:20:00Z', joinedAt: '2025-04-20' },
];

export const seedSkillCategories = [
  { id: 'cat-001', name: 'Technical', description: 'Engineering, data, and technology competencies.', subcategories: ['Programming', 'Cloud', 'Data'], createdAt: '2026-01-05T09:00:00Z' },
  { id: 'cat-002', name: 'Leadership', description: 'People management and strategic leadership skills.', subcategories: ['People Management', 'Strategy'], createdAt: '2026-01-05T09:05:00Z' },
  { id: 'cat-003', name: 'Communication', description: 'Written, verbal, and stakeholder communication.', subcategories: ['Presentation', 'Stakeholder Management'], createdAt: '2026-01-05T09:10:00Z' },
  { id: 'cat-004', name: 'Domain', description: 'Industry and business domain knowledge.', subcategories: ['HR Domain', 'Finance'], createdAt: '2026-01-05T09:15:00Z' },
];

export const seedSkills = [
  { id: 'sk-001', name: 'React Development', categoryId: 'cat-001', subcategory: 'Programming', description: 'Building modern web UIs with React and TypeScript.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:00:00Z' },
  { id: 'sk-002', name: 'Data Analysis', categoryId: 'cat-001', subcategory: 'Data', description: 'Analyzing datasets and deriving insights using SQL/BI tools.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:05:00Z' },
  { id: 'sk-003', name: 'Cloud Architecture', categoryId: 'cat-001', subcategory: 'Cloud', description: 'Designing scalable cloud solutions on Azure/AWS.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:10:00Z' },
  { id: 'sk-004', name: 'Project Management', categoryId: 'cat-002', subcategory: 'Strategy', description: 'Planning, executing, and delivering projects on time.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:15:00Z' },
  { id: 'sk-005', name: 'Stakeholder Communication', categoryId: 'cat-003', subcategory: 'Stakeholder Management', description: 'Managing expectations and communicating clearly with stakeholders.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:20:00Z' },
  { id: 'sk-006', name: 'People Leadership', categoryId: 'cat-002', subcategory: 'People Management', description: 'Coaching, mentoring, and leading teams effectively.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:25:00Z' },
  { id: 'sk-007', name: 'HR Compliance', categoryId: 'cat-004', subcategory: 'HR Domain', description: 'Understanding labor regulations and HR policies.', proficiencyScale: '1-5', createdAt: '2026-01-10T10:30:00Z' },
];

export const seedEmployees = [
  { id: 'emp-001', name: 'Sofia Laurent', email: 'sofia.laurent@dofinta.com', department: 'Engineering', designation: 'Frontend Engineer', experienceYears: 4, qualifications: 'BSc Computer Science', location: 'Paris', status: 'active', managerId: 'u-003', joinedAt: '2023-06-01', createdAt: '2026-01-12T09:00:00Z', avatarUrl: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop' },
  { id: 'emp-002', name: 'Lukas Weber', email: 'lukas.weber@dofinta.com', department: 'Engineering', designation: 'Backend Engineer', experienceYears: 6, qualifications: 'MSc Software Engineering', location: 'Berlin', status: 'active', managerId: 'u-003', joinedAt: '2022-09-15', createdAt: '2026-01-12T09:10:00Z', avatarUrl: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop' },
  { id: 'emp-003', name: 'Amara Diallo', email: 'amara.diallo@dofinta.com', department: 'Human Resources', designation: 'HR Specialist', experienceYears: 5, qualifications: 'BA Human Resources', location: 'Dakar', status: 'active', managerId: 'u-002', joinedAt: '2024-01-20', createdAt: '2026-01-12T09:20:00Z', avatarUrl: 'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop' },
  { id: 'emp-004', name: 'Hiroshi Tanaka', email: 'hiroshi.tanaka@dofinta.com', department: 'Data', designation: 'Data Analyst', experienceYears: 3, qualifications: 'BSc Statistics', location: 'Tokyo', status: 'active', managerId: 'u-003', joinedAt: '2024-07-01', createdAt: '2026-01-12T09:30:00Z', avatarUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop' },
  { id: 'emp-005', name: 'Nadia Rahman', email: 'nadia.rahman@dofinta.com', department: 'Product', designation: 'Product Manager', experienceYears: 7, qualifications: 'MBA', location: 'London', status: 'on_leave', managerId: 'u-002', joinedAt: '2021-11-05', createdAt: '2026-01-12T09:40:00Z', avatarUrl: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=96&h=96&fit=crop' },
];

export const seedEmployeeSkills = [
  { id: 'es-001', employeeId: 'emp-001', skillId: 'sk-001', proficiency: 4, certification: 'React Professional Cert', yearsOfExperience: 3, lastAssessedAt: '2026-11-01', notes: 'Strong UI delivery.', updatedAt: '2026-11-01T10:00:00Z' },
  { id: 'es-002', employeeId: 'emp-001', skillId: 'sk-005', proficiency: 3, certification: '', yearsOfExperience: 2, lastAssessedAt: '2026-11-01', notes: '', updatedAt: '2026-11-01T10:00:00Z' },
  { id: 'es-003', employeeId: 'emp-002', skillId: 'sk-003', proficiency: 4, certification: 'Azure Solutions Architect', yearsOfExperience: 4, lastAssessedAt: '2026-10-15', notes: '', updatedAt: '2026-10-15T10:00:00Z' },
  { id: 'es-004', employeeId: 'emp-002', skillId: 'sk-001', proficiency: 2, certification: '', yearsOfExperience: 1, lastAssessedAt: '2026-10-15', notes: 'Needs frontend upskilling.', updatedAt: '2026-10-15T10:00:00Z' },
  { id: 'es-005', employeeId: 'emp-003', skillId: 'sk-007', proficiency: 4, certification: 'SHRM-CP', yearsOfExperience: 4, lastAssessedAt: '2026-11-10', notes: '', updatedAt: '2026-11-10T10:00:00Z' },
  { id: 'es-006', employeeId: 'emp-003', skillId: 'sk-005', proficiency: 4, certification: '', yearsOfExperience: 5, lastAssessedAt: '2026-11-10', notes: '', updatedAt: '2026-11-10T10:00:00Z' },
  { id: 'es-007', employeeId: 'emp-004', skillId: 'sk-002', proficiency: 3, certification: 'Power BI Associate', yearsOfExperience: 2, lastAssessedAt: '2026-09-20', notes: '', updatedAt: '2026-09-20T10:00:00Z' },
  { id: 'es-008', employeeId: 'emp-004', skillId: 'sk-005', proficiency: 2, certification: '', yearsOfExperience: 1, lastAssessedAt: '2026-09-20', notes: '', updatedAt: '2026-09-20T10:00:00Z' },
  { id: 'es-009', employeeId: 'emp-005', skillId: 'sk-004', proficiency: 5, certification: 'PMP', yearsOfExperience: 6, lastAssessedAt: '2026-08-01', notes: '', updatedAt: '2026-08-01T10:00:00Z' },
  { id: 'es-010', employeeId: 'emp-005', skillId: 'sk-006', proficiency: 4, certification: '', yearsOfExperience: 5, lastAssessedAt: '2026-08-01', notes: '', updatedAt: '2026-08-01T10:00:00Z' },
];

export const seedRoles = [
  { id: 'role-001', title: 'Senior Frontend Engineer', department: 'Engineering', description: 'Leads frontend delivery and UI architecture.', responsibilities: 'Own UI architecture, mentor juniors, deliver features.', status: 'active', createdAt: '2026-01-15T09:00:00Z' },
  { id: 'role-002', title: 'Data Analyst', department: 'Data', description: 'Analyzes business data and builds reports.', responsibilities: 'Build dashboards, analyze trends, support decisions.', status: 'active', createdAt: '2026-01-15T09:10:00Z' },
  { id: 'role-003', title: 'HR Business Partner', department: 'Human Resources', description: 'Partners with leadership on people strategy.', responsibilities: 'Advise managers, ensure compliance, support talent planning.', status: 'active', createdAt: '2026-01-15T09:20:00Z' },
];

export const seedRoleRequirements = [
  { id: 'rr-001', roleId: 'role-001', skillId: 'sk-001', requiredLevel: 4, priority: 'must_have', notes: 'Core skill' },
  { id: 'rr-002', roleId: 'role-001', skillId: 'sk-005', requiredLevel: 3, priority: 'must_have', notes: '' },
  { id: 'rr-003', roleId: 'role-001', skillId: 'sk-003', requiredLevel: 2, priority: 'nice_to_have', notes: 'Helpful for deployments' },
  { id: 'rr-004', roleId: 'role-002', skillId: 'sk-002', requiredLevel: 4, priority: 'must_have', notes: '' },
  { id: 'rr-005', roleId: 'role-002', skillId: 'sk-005', requiredLevel: 3, priority: 'must_have', notes: '' },
  { id: 'rr-006', roleId: 'role-003', skillId: 'sk-007', requiredLevel: 4, priority: 'must_have', notes: '' },
  { id: 'rr-007', roleId: 'role-003', skillId: 'sk-005', requiredLevel: 4, priority: 'must_have', notes: '' },
  { id: 'rr-008', roleId: 'role-003', skillId: 'sk-006', requiredLevel: 3, priority: 'nice_to_have', notes: '' },
];

export const seedAssessments = [
  { id: 'as-001', employeeId: 'emp-001', skillId: 'sk-001', assessorId: 'u-003', assessedLevel: 4, criteria: 'Practical coding exercise + project review', assessmentDate: '2026-11-01', notes: 'Consistently delivers high-quality React code.', status: 'completed', createdAt: '2026-11-01T10:00:00Z' },
  { id: 'as-002', employeeId: 'emp-002', skillId: 'sk-001', assessorId: 'u-003', assessedLevel: 2, criteria: 'Project review', assessmentDate: '2026-10-15', notes: 'Basic familiarity; needs structured training.', status: 'completed', createdAt: '2026-10-15T10:00:00Z' },
  { id: 'as-003', employeeId: 'emp-004', skillId: 'sk-002', assessorId: 'u-002', assessedLevel: 3, criteria: 'Case study analysis', assessmentDate: '2026-09-20', notes: 'Good fundamentals, needs advanced SQL.', status: 'completed', createdAt: '2026-09-20T10:00:00Z' },
  { id: 'as-004', employeeId: 'emp-003', skillId: 'sk-007', assessorId: 'u-002', assessedLevel: 4, criteria: 'Policy review scenario', assessmentDate: '2026-11-10', notes: 'Strong compliance knowledge.', status: 'completed', createdAt: '2026-11-10T10:00:00Z' },
];

export const seedGaps = [
  { id: 'gap-001', employeeId: 'emp-002', roleId: 'role-001', skillId: 'sk-001', currentLevel: 2, requiredLevel: 4, gap: 2, priority: 'high', status: 'in_progress', actionPlan: 'Enroll in React upskilling program and pair with senior frontend.', dueDate: '2027-02-01', ownerId: 'u-003', createdAt: '2026-10-16T09:00:00Z', updatedAt: '2026-11-05T09:00:00Z' },
  { id: 'gap-002', employeeId: 'emp-004', roleId: 'role-002', skillId: 'sk-002', currentLevel: 3, requiredLevel: 4, gap: 1, priority: 'medium', status: 'open', actionPlan: 'Advanced SQL workshop and mentoring.', dueDate: '2027-03-15', ownerId: 'u-003', createdAt: '2026-09-21T09:00:00Z', updatedAt: '2026-09-21T09:00:00Z' },
  { id: 'gap-003', employeeId: 'emp-004', roleId: 'role-002', skillId: 'sk-005', currentLevel: 2, requiredLevel: 3, gap: 1, priority: 'medium', status: 'open', actionPlan: 'Stakeholder presentation practice.', dueDate: '2027-04-01', ownerId: 'u-002', createdAt: '2026-09-21T09:10:00Z', updatedAt: '2026-09-21T09:10:00Z' },
  { id: 'gap-004', employeeId: 'emp-001', roleId: 'role-001', skillId: 'sk-003', currentLevel: 1, requiredLevel: 2, gap: 1, priority: 'low', status: 'deferred', actionPlan: 'Intro to cloud fundamentals.', dueDate: '2027-06-01', ownerId: 'u-003', createdAt: '2026-11-02T09:00:00Z', updatedAt: '2026-11-02T09:00:00Z' },
];

export const seedActivities = [
  { id: 'act-001', userId: 'u-002', action: 'Employee profile created', module: 'Employees', entityId: 'emp-001', details: 'Sofia Laurent was added to Engineering.', createdAt: '2026-12-18T08:41:00Z' },
  { id: 'act-002', userId: 'u-003', action: 'Assessment recorded', module: 'Assessments', entityId: 'emp-002', details: 'React Development assessed at level 2 for Lukas Weber.', createdAt: '2026-12-18T08:12:00Z' },
  { id: 'act-003', userId: 'u-002', action: 'Skill gap updated', module: 'Gaps', entityId: 'gap-001', details: 'Gap for Lukas Weber (React Development) marked in progress.', createdAt: '2026-12-17T17:30:00Z' },
  { id: 'act-004', userId: 'u-001', action: 'Role profile created', module: 'Roles', entityId: 'role-001', details: 'Senior Frontend Engineer role was created.', createdAt: '2026-12-17T15:05:00Z' },
  { id: 'act-005', userId: 'u-002', action: 'Skill created', module: 'Skills', entityId: 'sk-006', details: 'People Leadership skill added to catalog.', createdAt: '2026-12-17T11:48:00Z' },
  { id: 'act-006', userId: 'u-003', action: 'Employee skill recorded', module: 'Employees', entityId: 'emp-004', details: 'Data Analysis skill recorded for Hiroshi Tanaka.', createdAt: '2026-12-16T14:22:00Z' },
];

export const seedNotifications = [
  { id: 'ntf-001', title: 'Assessment recorded', body: 'React Development assessment recorded for Lukas Weber.', createdAt: '2026-12-18T08:12:00Z', read: false, kind: 'assessment', ownerId: 'demo' },
  { id: 'ntf-002', title: 'Skill gap flagged', body: 'High gap identified for Lukas Weber on React Development.', createdAt: '2026-12-17T17:30:00Z', read: false, kind: 'gap', ownerId: 'demo' },
  { id: 'ntf-003', title: 'Employee added', body: 'Sofia Laurent was added to the employee directory.', createdAt: '2026-12-18T08:41:00Z', read: true, kind: 'employee', ownerId: 'demo' },
  { id: 'ntf-004', title: 'Role updated', body: 'Senior Frontend Engineer role requirements were updated.', createdAt: '2026-12-17T15:05:00Z', read: true, kind: 'role', ownerId: 'demo' },
];
