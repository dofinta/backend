import { useMemo, useState } from 'react';
import { Users, BookOpen, ClipboardCheck, AlertTriangle, Plus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import Button from '@/components/common/Button';
import Can from '@/components/auth/Can';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import { useStore } from '@/hooks/useDashboardData';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { employeeService, assessmentService } from '@/services/dataStore';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['oklch(81% .075 85)', '#5FA97C', 'oklch(70% .08 230)', '#D9A557', '#A78BFA', '#6E6F6B'];

export default function DashboardOverview() {
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const { employees, skills, assessments, gaps, roles, skillCategories, employeeSkills } = useStore();
  const [addEmp, setAddEmp] = useState(false);
  const [addAssess, setAddAssess] = useState(false);

  const firstName = (profile?.name || user?.displayName || user?.email?.split('@')[0] || 'there').split(' ')[0];
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

  const openGaps = gaps.filter((g) => g.status === 'open' || g.status === 'in_progress').length;
  const completedAssessments = assessments.filter((a) => a.status === 'completed').length;
  const activeEmployees = employees.filter((e) => e.status === 'active').length;

  const deptData = useMemo(() => {
    const map = {};
    employees.forEach((e) => { const k = e.department || 'Unassigned'; map[k] = (map[k] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [employees]);

  const gapByStatus = useMemo(() => {
    const map = { open: 0, in_progress: 0, resolved: 0, deferred: 0 };
    gaps.forEach((g) => { map[g.status] = (map[g.status] || 0) + 1; });
    return [
      { name: 'Open', value: map.open, color: '#D95C5C' },
      { name: 'In Progress', value: map.in_progress, color: '#D9A557' },
      { name: 'Resolved', value: map.resolved, color: '#5FA97C' },
      { name: 'Deferred', value: map.deferred, color: '#6E6F6B' },
    ].filter((d) => d.value > 0);
  }, [gaps]);

  const proficiencyDist = useMemo(() => {
    const buckets = [0,0,0,0,0];
    employeeSkills.forEach((es) => { const p = Number(es.proficiency); if (p>=1 && p<=5) buckets[p-1]++; });
    return buckets.map((v, i) => ({ level: `L${i+1}`, count: v }));
  }, [employeeSkills]);

  const recentGaps = [...gaps].sort((a,b)=> (b.updatedAt||'').localeCompare(a.updatedAt||'')).slice(0,5);
  const recentAssessments = [...assessments].sort((a,b)=> (b.assessmentDate||'').localeCompare(a.assessmentDate||'')).slice(0,5);
  const skillName = (id) => skills.find((s)=>s.id===id)?.name || 'Skill';
  const empName = (id) => employees.find((e)=>e.id===id)?.name || 'Employee';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">{greeting}, {firstName}</h1>
          <p className="mt-1 text-sm text-ink-muted">Here’s a snapshot of your workforce skills and talent readiness.</p>
        </div>
        <div className="flex items-center gap-2">
          <Can permission="employees.write"><Button variant="primary" icon={Plus} onClick={() => setAddEmp(true)}>Add Employee</Button></Can>
          <Can permission="assessments.write"><Button icon={ClipboardCheck} onClick={() => setAddAssess(true)}>Record Assessment</Button></Can>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={employees.length} icon={Users} trend={`${activeEmployees} active`} sub="Across all departments" delay={0} />
        <StatCard label="Skills in Catalog" value={skills.length} icon={BookOpen} trend={`${skillCategories.length} categories`} sub="Standardized skill definitions" delay={0.05} />
        <StatCard label="Assessments" value={assessments.length} icon={ClipboardCheck} trend={`${completedAssessments} completed`} sub="Recorded skill assessments" delay={0.1} />
        <StatCard label="Open Skill Gaps" value={openGaps} icon={AlertTriangle} trend={openGaps > 0 ? 'Needs attention' : 'On track'} trendTone={openGaps > 0 ? 'bad' : 'ok'} sub={`${gaps.length} total tracked`} delay={0.15} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-5 xl:col-span-2">
          <h3 className="font-display text-sm font-semibold text-ink">Workforce by Department</h3>
          <p className="mb-4 text-xs text-ink-faint">Employee distribution across departments</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222424" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={{ stroke: '#2B2D2D' }} tickLine={false} />
                <YAxis tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1D1F1F', border: '1px solid #2B2D2D', borderRadius: 6, color: '#F4F3EF' }} />
                <Bar dataKey="value" fill="oklch(81% .075 85)" radius={[4,4,0,0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Gap Status</h3>
          <p className="mb-2 text-xs text-ink-faint">Current development gap breakdown</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={gapByStatus.length ? gapByStatus : [{name:'No gaps', value:1, color:'#2B2D2D'}]} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="85%" paddingAngle={2} strokeWidth={0}>
                  {(gapByStatus.length ? gapByStatus : [{color:'#2B2D2D'}]).map((e,i)=>(<Cell key={i} fill={e.color} />))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1D1F1F', border: '1px solid #2B2D2D', borderRadius: 6, color: '#F4F3EF' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1.5">
            {gapByStatus.map((r)=>(<li key={r.name} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2 text-ink-muted"><span className="h-2 w-2 rounded-full" style={{background:r.color}} />{r.name}</span><span className="font-medium text-ink">{r.value}</span></li>))}
            {!gapByStatus.length && <li className="text-xs text-ink-faint">No gaps tracked yet.</li>}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-5 xl:col-span-2">
          <h3 className="font-display text-sm font-semibold text-ink">Proficiency Distribution</h3>
          <p className="mb-4 text-xs text-ink-faint">Employee skill records by proficiency level</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={proficiencyDist} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222424" vertical={false} />
                <XAxis dataKey="level" tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={{ stroke: '#2B2D2D' }} tickLine={false} />
                <YAxis tick={{ fill: '#6E6F6B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1D1F1F', border: '1px solid #2B2D2D', borderRadius: 6, color: '#F4F3EF' }} />
                <Bar dataKey="count" fill="oklch(70% .08 230)" radius={[4,4,0,0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Quick Summary</h3>
          <p className="mb-4 text-xs text-ink-faint">Workspace at a glance</p>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><dt className="text-ink-muted">Job roles defined</dt><dd className="font-medium text-ink">{roles.length}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-ink-muted">Skill categories</dt><dd className="font-medium text-ink">{skillCategories.length}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-ink-muted">Employee-skill records</dt><dd className="font-medium text-ink">{employeeSkills.length}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-ink-muted">Resolved gaps</dt><dd className="font-medium text-ok">{gaps.filter((g)=>g.status==='resolved').length}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-ink-muted">High priority gaps</dt><dd className="font-medium text-bad">{gaps.filter((g)=>g.priority==='high' && g.status!=='resolved').length}</dd></div>
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Recent Skill Gaps</h3>
          <p className="mb-3 text-xs text-ink-faint">Latest identified or updated gaps</p>
          <ul className="divide-y divide-line/60">
            {recentGaps.map((g)=>(
              <li key={g.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{empName(g.employeeId)}</p>
                  <p className="truncate text-xs text-ink-faint">{skillName(g.skillId)} · Gap {g.gap} (L{g.currentLevel}→L{g.requiredLevel})</p>
                </div>
                <span className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium ${g.priority==='high'?'border-bad/30 bg-bad-soft text-bad':g.priority==='medium'?'border-warn/30 bg-warn-soft text-warn':'border-info/30 bg-info-soft text-info'}`}>{g.priority}</span>
              </li>
            ))}
            {!recentGaps.length && <li className="py-6 text-center text-sm text-ink-faint">No skill gaps recorded yet.</li>}
          </ul>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Recent Assessments</h3>
          <p className="mb-3 text-xs text-ink-faint">Latest skill assessments</p>
          <ul className="divide-y divide-line/60">
            {recentAssessments.map((a)=>(
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{empName(a.employeeId)}</p>
                  <p className="truncate text-xs text-ink-faint">{skillName(a.skillId)} · {a.assessmentDate}</p>
                </div>
                <span className="shrink-0 rounded border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">Level {a.assessedLevel}</span>
              </li>
            ))}
            {!recentAssessments.length && <li className="py-6 text-center text-sm text-ink-faint">No assessments recorded yet.</li>}
          </ul>
        </div>
      </div>

      <CreateRecordModal
        controlledOpen={addEmp}
        onCloseControlled={() => setAddEmp(false)}
        title="Add Employee"
        subtitle="Create a new employee profile."
        submitLabel="Create Employee"
        fields={[
          { key: 'name', label: 'Full name', required: true },
          { key: 'email', label: 'Email', required: true, type: 'email' },
          { key: 'department', label: 'Department', required: true },
          { key: 'designation', label: 'Designation', required: true },
          { key: 'experienceYears', label: 'Years of experience', type: 'number', defaultValue: 0 },
          { key: 'qualifications', label: 'Qualifications', required: false },
          { key: 'location', label: 'Location', required: false },
          { key: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'inactive',label:'Inactive'},{value:'on_leave',label:'On Leave'}], defaultValue:'active' },
        ]}
        onCreate={async (data) => { try { await employeeService.create({ ...data, experienceYears: Number(data.experienceYears||0) }); toast('Employee profile created.'); } catch(e){ toast(e.message,'error'); } }}
      />
      <CreateRecordModal
        controlledOpen={addAssess}
        onCloseControlled={() => setAddAssess(false)}
        title="Record Assessment"
        subtitle="Record a skill assessment for an employee."
        submitLabel="Save Assessment"
        fields={[
          { key: 'employeeId', label: 'Employee', type: 'select', required: true, options: employees.map((e)=>({value:e.id,label:e.name})) },
          { key: 'skillId', label: 'Skill', type: 'select', required: true, options: skills.map((s)=>({value:s.id,label:s.name})) },
          { key: 'assessedLevel', label: 'Assessed level (1-5)', type: 'number', min:1, step:1, defaultValue:3, required: true },
          { key: 'criteria', label: 'Assessment criteria', required: true },
          { key: 'assessmentDate', label: 'Assessment date', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0,10) },
          { key: 'status', label: 'Status', type: 'select', options: [{value:'completed',label:'Completed'},{value:'draft',label:'Draft'}], defaultValue:'completed' },
          { key: 'notes', label: 'Notes', type: 'textarea', required: false },
        ]}
        onCreate={async (data) => { try { await assessmentService.create({ ...data, assessedLevel: Number(data.assessedLevel) }); toast('Assessment recorded.'); } catch(e){ toast(e.message,'error'); } }}
      />
    </div>
  );
}
