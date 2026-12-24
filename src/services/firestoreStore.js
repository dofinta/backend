import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { can } from './permissions';
import { seedEmployees, seedSkillCategories, seedSkills, seedEmployeeSkills, seedRoles, seedRoleRequirements, seedAssessments, seedGaps, seedUsers, seedActivities, seedNotifications } from '../data/seed';

const COLLECTIONS = {
  employees: 'employees',
  skillCategories: 'skillCategories',
  skills: 'skills',
  employeeSkills: 'employeeSkills',
  roles: 'jobRoles',
  roleRequirements: 'roleRequirements',
  assessments: 'assessments',
  gaps: 'skillGaps',
  users: 'users',
  activity: 'activity',
  notifications: 'notifications',
};

const DEMO_ROWS = {
  employees: seedEmployees,
  skillCategories: seedSkillCategories,
  skills: seedSkills,
  employeeSkills: seedEmployeeSkills,
  roles: seedRoles,
  roleRequirements: seedRoleRequirements,
  assessments: seedAssessments,
  gaps: seedGaps,
  users: seedUsers,
  activity: seedActivities,
  notifications: seedNotifications,
};

const DEMO_IDS = new Set(Object.values(DEMO_ROWS).flat().map((row) => row.id));
const HIDDEN_DEMO_KEY = 'dofinta.hidden-demo-ids';
const PROMOTED_DEMO_KEY = 'dofinta.promoted-demo-ids';

function loadIdSet(key) {
  try { return new Set(JSON.parse(localStorage.getItem(key) ?? '[]')); } catch { return new Set(); }
}
function saveIdSet(key, ids) {
  try { localStorage.setItem(key, JSON.stringify([...ids])); } catch { /* ignore */ }
}
const hiddenDemoIds = loadIdSet(HIDDEN_DEMO_KEY);
const promotedDemoIds = loadIdSet(PROMOTED_DEMO_KEY);
const scopedDemoKey = (uid, id) => `${uid}:${id}`;
const isHiddenDemo = (uid, id) => hiddenDemoIds.has(scopedDemoKey(uid, id));
const isPromotedDemo = (uid, id) => promotedDemoIds.has(scopedDemoKey(uid, id));
function hideDemoId(id, uid) {
  if (!DEMO_IDS.has(id) || !uid) return;
  const key = scopedDemoKey(uid, id);
  hiddenDemoIds.add(key); promotedDemoIds.delete(key);
  saveIdSet(HIDDEN_DEMO_KEY, hiddenDemoIds); saveIdSet(PROMOTED_DEMO_KEY, promotedDemoIds);
}
function promoteDemoId(id, uid) {
  if (!DEMO_IDS.has(id) || !uid) return;
  const key = scopedDemoKey(uid, id);
  promotedDemoIds.add(key); hiddenDemoIds.delete(key);
  saveIdSet(PROMOTED_DEMO_KEY, promotedDemoIds); saveIdSet(HIDDEN_DEMO_KEY, hiddenDemoIds);
}

const DATE_FIELDS = {
  employees: 'createdAt', skillCategories: 'createdAt', skills: 'createdAt', employeeSkills: 'updatedAt',
  roles: 'createdAt', roleRequirements: 'id', assessments: 'assessmentDate', gaps: 'updatedAt',
  users: 'joinedAt', activity: 'createdAt', notifications: 'createdAt',
};

const EMPTY_STATE = {
  employees: [], skillCategories: [], skills: [], employeeSkills: [], roles: [], roleRequirements: [],
  assessments: [], gaps: [], users: [], activity: [], notifications: [],
  loading: true, syncError: null, ownerId: null,
};

const listeners = new Set();
let unsubscribers = [];
let state = { ...EMPTY_STATE };

const nowIso = () => new Date().toISOString();
const newId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function emit() { state = { ...state }; for (const fn of listeners) fn(); }

function sortRows(key, rows) {
  const field = DATE_FIELDS[key] || 'createdAt';
  return [...rows].sort((a, b) => {
    const av = a[field] ? new Date(a[field]).getTime() : (typeof a[field] === 'string' ? 0 : 0);
    const bv = b[field] ? new Date(b[field]).getTime() : (typeof b[field] === 'string' ? 0 : 0);
    return bv - av;
  });
}

function withScopedRows(key, rows) {
  const uid = state.ownerId ?? auth.currentUser?.uid ?? 'local-demo';
  const demoRows = (DEMO_ROWS[key] ?? []).filter((row) => !isHiddenDemo(uid, row.id) && !isPromotedDemo(uid, row.id)).map((r) => ({ ...r }));
  const demoIds = new Set(demoRows.map((r) => r.id));
  const localRows = localRowsFor(key, uid);
  // User-owned dashboard: show only this user's records plus shared demo/sample data.
  let dbRows = rows.filter((row) => !demoIds.has(row.id));
  if (key === 'notifications') {
    dbRows = dbRows.filter((r) => r.ownerId === uid);
  } else {
    dbRows = dbRows.filter((r) => r.ownerId ? r.ownerId === uid : false);
  }
  const merged = [...dbRows, ...localRows.filter((r) => !dbRows.some((x) => x.id === r.id)), ...demoRows];
  return sortRows(key, merged);
}

export let currentUser = { id: 'local', uid: 'local', name: 'Workspace User', email: '', role: 'employee', avatarUrl: null };

export function setCurrentUserData(profile) {
  if (!profile) {
    currentUser = { id: 'local', uid: 'local', name: 'Workspace User', email: '', role: 'employee', avatarUrl: null };
    emit(); return;
  }
  currentUser = { ...currentUser, ...profile, id: profile.uid ?? profile.id, uid: profile.uid ?? profile.id, role: profile.role ?? 'employee' };
  emit();
}

export const store = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

function loadDemoState(uid) {
  const owner = uid || 'local-demo';
  const next = { ...EMPTY_STATE, loading: false, syncError: null, ownerId: owner };
  Object.keys(COLLECTIONS).forEach((key) => { next[key] = withScopedRows(key, []); });
  state = next;
  emit();
}

export function stopFirestoreSync() {
  unsubscribers.forEach((u) => u()); unsubscribers = [];
  loadDemoState(null);
}

export function startFirestoreSync(uid) {
  stopFirestoreSync();
  state = { ...EMPTY_STATE, loading: true, syncError: null, ownerId: uid || 'local-demo' };
  // show hardcoded/demo data immediately
  Object.keys(COLLECTIONS).forEach((key) => { state[key] = withScopedRows(key, []); });
  emit();
  let pending = Object.keys(COLLECTIONS).length;
  const markLoaded = () => { if (pending > 0) { pending -= 1; if (pending === 0) { state = { ...state, loading: false }; emit(); } } };
  Object.entries(COLLECTIONS).forEach(([key, name]) => {
    let source = collection(db, name);
    if (key === 'notifications' && uid) source = query(source, where('ownerId', '==', uid));
    const unsubscribe = onSnapshot(source, (snapshot) => {
      const rows = snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
      state = { ...state, [key]: withScopedRows(key, rows), syncError: null }; markLoaded(); emit();
    }, (error) => {
      // keep demo data visible on permission/config errors
      state = { ...state, syncError: error?.message ?? 'Firestore synchronization failed.', loading: false }; markLoaded(); emit();
    });
    unsubscribers.push(unsubscribe);
  });
}

// initialize with demo data so dashboard is populated before auth/sync
loadDemoState(null);

export async function ensureUserProfile(firebaseUser, displayName) {
  const ref = doc(db, 'users', firebaseUser.uid);
  const snapshot = await getDoc(ref);
  if (snapshot.exists()) return { ...snapshot.data(), uid: firebaseUser.uid, id: firebaseUser.uid };
  const profile = {
    uid: firebaseUser.uid,
    name: displayName || firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : null) || 'Workspace User',
    email: firebaseUser.email || '',
    role: 'administrator',
    avatarUrl: firebaseUser.photoURL ?? null,
    status: 'active',
    lastActive: nowIso(),
    joinedAt: nowIso().slice(0, 10),
    department: '',
  };
  await setDoc(ref, profile);
  return profile;
}

const LOCAL_KEY = 'dofinta.local-records';
function loadLocalRecords() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'); } catch { return {}; } }
function saveLocalRecords(map) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(map)); } catch { /* ignore */ } }
function localRowsFor(name, uid) {
  const map = loadLocalRecords();
  const rows = Array.isArray(map[name]) ? map[name] : [];
  return rows.filter((r) => r.ownerId === uid);
}
function upsertLocalRow(name, row) {
  const map = loadLocalRecords();
  const rows = Array.isArray(map[name]) ? map[name] : [];
  map[name] = [...rows.filter((r) => r.id !== row.id), row];
  saveLocalRecords(map);
}
function removeLocalRow(name, id) {
  const map = loadLocalRecords();
  const rows = Array.isArray(map[name]) ? map[name] : [];
  map[name] = rows.filter((r) => r.id !== id);
  saveLocalRecords(map);
}

export async function logActivity(userId, action, module, entityId, details) {
  if (!auth.currentUser) return;
  const id = newId('act-');
  const record = { id, userId, action, module, entityId: entityId ?? null, details: details || '', createdAt: nowIso(), ownerId: auth.currentUser.uid };
  try { await setDoc(doc(db, 'activity', id), record); }
  catch { upsertLocalRow('activity', record); state = { ...state, activity: withScopedRows('activity', [...(state.activity||[]).filter((r)=>r.id!==id), record]) }; emit(); }
}

export async function pushNotification(title, body, kind) {
  if (!auth.currentUser) return;
  const id = newId('ntf-');
  const record = { id, title, body, kind, ownerId: auth.currentUser.uid, read: false, createdAt: nowIso() };
  try { await setDoc(doc(db, 'notifications', id), record); }
  catch { upsertLocalRow('notifications', record); state = { ...state, notifications: withScopedRows('notifications', [...(state.notifications||[]).filter((r)=>r.id!==id), record]) }; emit(); }
}

async function createRecord(name, data, forcedId) {
  const ref = forcedId ? doc(db, name, forcedId) : doc(collection(db, name));
  const uid = state.ownerId ?? auth.currentUser?.uid ?? null;
  const record = { ...data, id: ref.id, ownerId: data.ownerId ?? uid };
  state = { ...state, [name]: sortRows(name, [...(state[name] ?? []).filter((r) => r.id !== record.id), record]) };
  emit();
  try {
    await setDoc(ref, record);
    removeLocalRow(name, record.id);
  } catch (err) {
    upsertLocalRow(name, record);
    console.warn('Firestore write failed, saved locally:', err?.message || err);
  }
  return record;
}
async function updateRecord(name, id, data) {
  const ref = doc(db, name, id);
  const uid = state.ownerId ?? auth.currentUser?.uid ?? null;
  const existing = (state[name] || []).find((r) => r.id === id) || {};
  const patch = { ...existing, ...data, id, updatedAt: nowIso(), ownerId: existing.ownerId || uid };
  promoteDemoId(id, uid);
  state = { ...state, [name]: sortRows(name, (state[name] ?? []).map((r) => (r.id === id ? patch : r))) };
  emit();
  try {
    await setDoc(ref, patch, { merge: true });
    removeLocalRow(name, id);
  } catch (err) {
    upsertLocalRow(name, patch);
    console.warn('Firestore update failed, saved locally:', err?.message || err);
  }
}
async function deleteRecord(name, id) {
  const uid = state.ownerId ?? auth.currentUser?.uid ?? null;
  hideDemoId(id, uid);
  removeLocalRow(name, id);
  state = { ...state, [name]: (state[name] ?? []).filter((r) => r.id !== id) };
  emit();
  try { await deleteDoc(doc(db, name, id)); } catch (err) { console.warn('Firestore delete failed, removed locally:', err?.message || err); }
}

function assertPermission(permission) {
  if (!can(currentUser?.role, permission)) throw new Error('You do not have permission to perform this action.');
}

export const employeeService = {
  list: () => state.employees,
  get: (id) => state.employees.find((e) => e.id === id),
  async create(data) {
    assertPermission('employees.write');
    const record = { ...data, createdAt: nowIso(), createdById: currentUser.id, status: data.status || 'active' };
    const created = await createRecord('employees', record);
    await logActivity(currentUser.id, 'Employee profile created', 'Employees', created.id, `${created.name} was added to ${created.department}.`);
    await pushNotification('Employee added', `${created.name} was added to the directory.`, 'employee');
    return created;
  },
  async update(id, data) {
    assertPermission('employees.write');
    await updateRecord('employees', id, data);
    await logActivity(currentUser.id, 'Employee profile updated', 'Employees', id, `${data.name ?? 'Employee'} profile was updated.`);
  },
  async remove(id) {
    assertPermission('employees.write');
    const item = state.employees.find((e) => e.id === id);
    await deleteRecord('employees', id);
    // cascade local cleanup for related records
    for (const rec of (state.employeeSkills ?? []).filter((r) => r.employeeId === id)) await deleteRecord('employeeSkills', rec.id).catch(() => {});
    await logActivity(currentUser.id, 'Employee profile removed', 'Employees', id, `${item?.name ?? 'Employee'} was removed.`);
  },
};

export const skillCategoryService = {
  list: () => state.skillCategories,
  async create(data) {
    assertPermission('skills.write');
    const created = await createRecord('skillCategories', { ...data, createdAt: nowIso() });
    await logActivity(currentUser.id, 'Skill category created', 'Skills', created.id, `Category "${created.name}" was created.`);
    return created;
  },
  async update(id, data) { assertPermission('skills.write'); await updateRecord('skillCategories', id, data); },
  async remove(id) {
    assertPermission('skills.write');
    const item = state.skillCategories.find((c) => c.id === id);
    await deleteRecord('skillCategories', id);
    await logActivity(currentUser.id, 'Skill category removed', 'Skills', id, `Category "${item?.name ?? id}" was removed.`);
  },
};

export const skillService = {
  list: () => state.skills,
  async create(data) {
    assertPermission('skills.write');
    const created = await createRecord('skills', { ...data, proficiencyScale: data.proficiencyScale || '1-5', createdAt: nowIso() });
    await logActivity(currentUser.id, 'Skill created', 'Skills', created.id, `Skill "${created.name}" was added to the catalog.`);
    return created;
  },
  async update(id, data) { assertPermission('skills.write'); await updateRecord('skills', id, data); await logActivity(currentUser.id, 'Skill updated', 'Skills', id, `Skill "${data.name ?? id}" was updated.`); },
  async remove(id) {
    assertPermission('skills.write');
    const item = state.skills.find((s) => s.id === id);
    await deleteRecord('skills', id);
    await logActivity(currentUser.id, 'Skill removed', 'Skills', id, `Skill "${item?.name ?? id}" was removed.`);
  },
};

export const employeeSkillService = {
  list: () => state.employeeSkills,
  async create(data) {
    assertPermission('employees.write');
    const created = await createRecord('employeeSkills', { ...data, updatedAt: nowIso() });
    await logActivity(currentUser.id, 'Employee skill recorded', 'Employees', created.employeeId, `Skill record added/updated for employee.`);
    return created;
  },
  async update(id, data) { assertPermission('employees.write'); await updateRecord('employeeSkills', id, data); },
  async remove(id) { assertPermission('employees.write'); await deleteRecord('employeeSkills', id); },
};

export const roleService = {
  list: () => state.roles,
  get: (id) => state.roles.find((r) => r.id === id),
  async create(data) {
    assertPermission('roles.write');
    const created = await createRecord('roles', { ...data, status: data.status || 'active', createdAt: nowIso() });
    await logActivity(currentUser.id, 'Role profile created', 'Roles', created.id, `Role "${created.title}" was created.`);
    return created;
  },
  async update(id, data) { assertPermission('roles.write'); await updateRecord('roles', id, data); await logActivity(currentUser.id, 'Role profile updated', 'Roles', id, `Role "${data.title ?? id}" was updated.`); },
  async remove(id) {
    assertPermission('roles.write');
    const item = state.roles.find((r) => r.id === id);
    await deleteRecord('roles', id);
    for (const req of (state.roleRequirements ?? []).filter((r) => r.roleId === id)) await deleteRecord('roleRequirements', req.id).catch(() => {});
    await logActivity(currentUser.id, 'Role profile removed', 'Roles', id, `Role "${item?.title ?? id}" was removed.`);
  },
};

export const roleRequirementService = {
  list: () => state.roleRequirements,
  async create(data) {
    assertPermission('roles.write');
    const created = await createRecord('roleRequirements', { ...data });
    await logActivity(currentUser.id, 'Role requirement added', 'Roles', data.roleId, `A skill requirement was added to a role.`);
    return created;
  },
  async update(id, data) { assertPermission('roles.write'); await updateRecord('roleRequirements', id, data); },
  async remove(id) { assertPermission('roles.write'); await deleteRecord('roleRequirements', id); },
};

export const assessmentService = {
  list: () => state.assessments,
  async create(data) {
    assertPermission('assessments.write');
    const created = await createRecord('assessments', { ...data, status: data.status || 'completed', createdAt: nowIso() });
    await logActivity(currentUser.id, 'Assessment recorded', 'Assessments', created.employeeId, `Skill assessment recorded (level ${created.assessedLevel}).`);
    await pushNotification('Assessment recorded', `A new skill assessment was recorded.`, 'assessment');
    return created;
  },
  async update(id, data) { assertPermission('assessments.write'); await updateRecord('assessments', id, data); await logActivity(currentUser.id, 'Assessment updated', 'Assessments', id, `Assessment record was updated.`); },
  async remove(id) { assertPermission('assessments.write'); await deleteRecord('assessments', id); await logActivity(currentUser.id, 'Assessment removed', 'Assessments', id, `Assessment record was removed.`); },
};

export const gapService = {
  list: () => state.gaps,
  async create(data) {
    assertPermission('gaps.write');
    const gap = Math.max(0, Number(data.requiredLevel || 0) - Number(data.currentLevel || 0));
    const created = await createRecord('gaps', { ...data, gap, status: data.status || 'open', priority: data.priority || (gap >= 2 ? 'high' : gap === 1 ? 'medium' : 'low'), createdAt: nowIso() });
    await logActivity(currentUser.id, 'Skill gap recorded', 'Gaps', created.employeeId, `Skill gap recorded (gap ${created.gap}).`);
    return created;
  },
  async update(id, data) {
    assertPermission('gaps.write');
    const patch = { ...data };
    if (data.requiredLevel !== undefined || data.currentLevel !== undefined) {
      const existing = (state.gaps ?? []).find((g) => g.id === id) || {};
      const req = Number(data.requiredLevel ?? existing.requiredLevel ?? 0);
      const cur = Number(data.currentLevel ?? existing.currentLevel ?? 0);
      patch.gap = Math.max(0, req - cur);
    }
    await updateRecord('gaps', id, patch);
    await logActivity(currentUser.id, 'Skill gap updated', 'Gaps', id, `Skill gap record was updated.`);
  },
  async remove(id) { assertPermission('gaps.write'); await deleteRecord('gaps', id); await logActivity(currentUser.id, 'Skill gap removed', 'Gaps', id, `Skill gap record was removed.`); },
};

export const userService = {
  list: () => state.users,
  async invite(data) {
    assertPermission('team.write');
    const user = { name: data.name, email: data.email, role: data.role || 'employee', department: data.department || '', avatarUrl: null, status: 'active', lastActive: nowIso(), joinedAt: nowIso().slice(0, 10) };
    const created = await createRecord('users', user, newId('u-'));
    await logActivity(currentUser.id, 'User invited', 'Team', null, `${created.name} invited as ${created.role.replaceAll('_', ' ')}.`);
    await pushNotification('Team update', `${created.name} was invited to the workspace.`, 'system');
    return created;
  },
  async update(id, data) { assertPermission('team.write'); await updateRecord('users', id, data); },
  async remove(id) {
    assertPermission('team.write');
    const member = state.users.find((u) => u.id === id);
    await deleteRecord('users', id);
    await logActivity(currentUser.id, 'Team member removed', 'Team', null, `${member?.name ?? 'Member'} was removed.`);
  },
};

export const notificationService = {
  list: () => state.notifications,
  async markAllRead() {
    if (!auth.currentUser) return;
    const snapshot = await getDocs(query(collection(db, 'notifications'), where('ownerId', '==', auth.currentUser.uid)));
    const batch = writeBatch(db);
    snapshot.docs.forEach((item) => batch.update(item.ref, { read: true }));
    await batch.commit();
  },
  async markRead(id) { await updateDoc(doc(db, 'notifications', id), { read: true }); },
  async remove(id) { await deleteRecord('notifications', id); },
};

export const activityService = {
  list: () => state.activity,
  async create(data) {
    assertPermission('activity.write');
    return createRecord('activity', { userId: data.userId || currentUser.id, action: data.action, module: data.module, entityId: data.entityId || null, details: data.details || '', createdAt: nowIso() }, newId('act-'));
  },
  async remove(id) { assertPermission('activity.write'); await deleteRecord('activity', id); },
};

export async function seedFirestore() {
  assertPermission('data.seed');
  const batch = writeBatch(db);
  Object.entries(DEMO_ROWS).forEach(([name, rows]) => {
    (rows || []).forEach((row) => batch.set(doc(db, name, row.id), { ...row, id: row.id }, { merge: true }));
  });
  await batch.commit();
}
