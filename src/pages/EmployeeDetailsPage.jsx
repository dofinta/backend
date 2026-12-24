import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, BookOpen, Plus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import StatusBadge from '@/components/common/StatusBadge';
import DataTable from '@/components/common/DataTable';
import EmptyState from '@/components/common/EmptyState';
import Can from '@/components/auth/Can';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import CrudRowActions from '@/components/common/CrudRowActions';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { employeeSkillService } from '@/services/dataStore';
import { proficiencyLabel } from '@/utils/statusHelpers';

export default function EmployeeDetailsPage() {
  const { employeeId } = useParams();
  const { toast } = useToast();
  const { employees, skills, employeeSkills, assessments, gaps, roles } = useStore();
  const employee = employees.find((e) => e.id === employeeId);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const mySkills = useMemo(() => employeeSkills.filter((es) => es.employeeId === employeeId), [employeeSkills, employeeId]);
  const myAssess = useMemo(() => assessments.filter((a) => a.employeeId === employeeId), [assessments, employeeId]);
  const myGaps = useMemo(() => gaps.filter((g) => g.employeeId === employeeId), [gaps, employeeId]);
  const skillName = (id) => skills.find((s)=>s.id===id)?.name || 'Unknown skill';
  const roleName = (id) => roles.find((r)=>r.id===id)?.title || '-';

  if (!employee) return <div className="space-y-4"><Link to="/dashboard/employees" className="inline-flex items-center gap-2 text-sm text-accent hover:underline"><ArrowLeft size={14}/>Back to employees</Link><EmptyState icon={User} title="Employee not found" message="This employee profile does not exist." /></div>;

  const fields = [
    { key: 'skillId', label: 'Skill', type: 'select', required: true, options: skills.map((s)=>({value:s.id,label:s.name})) },
    { key: 'proficiency', label: 'Proficiency (1-5)', type: 'number', min:1, step:1, required: true, defaultValue: 3 },
    { key: 'certification', label: 'Certification', required: false },
    { key: 'yearsOfExperience', label: 'Years of experience', type: 'number', min:0, defaultValue: 0 },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ];

  const confirmDelete = async () => { setSaving(true); try { await employeeSkillService.remove(deleting.id); toast('Skill record removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const skillCols = [
    { key: 'skill', header: 'Skill', render: (r) => <span className="font-medium text-ink">{skillName(r.skillId)}</span> },
    { key: 'proficiency', header: 'Proficiency', render: (r) => <span className="text-ink-muted">{proficiencyLabel(r.proficiency)}</span> },
    { key: 'certification', header: 'Certification', render: (r) => <span className="text-ink-muted">{r.certification || '-'}</span> },
    { key: 'yearsOfExperience', header: 'Years', render: (r) => <span className="text-ink-muted">{r.yearsOfExperience ?? 0}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <CrudRowActions permission="employees.write" name="skill record" onEdit={()=>setEditing(r)} onDelete={()=>setDeleting(r)} /> },
  ];
  const assessCols = [
    { key: 'skill', header: 'Skill', render: (r) => <span className="text-ink">{skillName(r.skillId)}</span> },
    { key: 'assessedLevel', header: 'Level', render: (r) => <span className="text-ink-muted">L{r.assessedLevel}</span> },
    { key: 'criteria', header: 'Criteria', render: (r) => <span className="block max-w-xs truncate text-ink-muted">{r.criteria}</span> },
    { key: 'assessmentDate', header: 'Date', render: (r) => <span className="text-ink-muted">{r.assessmentDate}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} size="sm" /> },
  ];
  const gapCols = [
    { key: 'skill', header: 'Skill', render: (r) => <span className="text-ink">{skillName(r.skillId)}</span> },
    { key: 'role', header: 'Target Role', render: (r) => <span className="text-ink-muted">{roleName(r.roleId)}</span> },
    { key: 'gap', header: 'Gap', render: (r) => <span className="text-ink-muted">L{r.currentLevel} → L{r.requiredLevel} (gap {r.gap})</span> },
    { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} size="sm" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} size="sm" /> },
  ];

  return (
    <div className="space-y-6">
      <Link to="/dashboard/employees" className="inline-flex items-center gap-2 text-sm text-accent hover:underline"><ArrowLeft size={14}/>Back to employees</Link>
      <PageHeader title={employee.name} description={`${employee.designation} · ${employee.department}`} actions={<StatusBadge status={employee.status} />} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-5 md:col-span-1">
          <h3 className="mb-3 font-display text-sm font-semibold text-ink">Profile</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Email</dt><dd className="truncate text-ink">{employee.email}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Department</dt><dd className="text-ink">{employee.department}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Designation</dt><dd className="text-ink">{employee.designation}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Experience</dt><dd className="text-ink">{employee.experienceYears ?? 0} years</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Qualifications</dt><dd className="text-right text-ink">{employee.qualifications || '-'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Location</dt><dd className="text-ink">{employee.location || '-'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-faint">Joined</dt><dd className="text-ink">{employee.joinedAt || '-'}</dd></div>
          </dl>
        </div>
        <div className="rounded-lg border border-line bg-card md:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div><h3 className="font-display text-sm font-semibold text-ink">Skills & Proficiency</h3><p className="text-xs text-ink-faint">Recorded skills for this employee</p></div>
            <Can permission="employees.write"><Button size="sm" variant="primary" icon={Plus} onClick={()=>setAddOpen(true)}>Add Skill</Button></Can>
          </div>
          <DataTable columns={skillCols} rows={mySkills} emptyState={<EmptyState icon={BookOpen} title="No skills recorded" message="Add skills and proficiency for this employee." />} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-lg border border-line bg-card">
          <div className="border-b border-line px-5 py-4"><h3 className="font-display text-sm font-semibold text-ink">Assessment History</h3></div>
          <DataTable columns={assessCols} rows={myAssess} emptyState={<EmptyState icon={User} title="No assessments" message="No assessments recorded for this employee." />} />
        </div>
        <div className="rounded-lg border border-line bg-card">
          <div className="border-b border-line px-5 py-4"><h3 className="font-display text-sm font-semibold text-ink">Skill Gaps</h3></div>
          <DataTable columns={gapCols} rows={myGaps} emptyState={<EmptyState icon={User} title="No gaps" message="No skill gaps recorded for this employee." />} />
        </div>
      </div>

      <CreateRecordModal controlledOpen={addOpen} onCloseControlled={()=>setAddOpen(false)} title="Add Employee Skill" subtitle={`Record a skill for ${employee.name}.`} submitLabel="Add Skill" fields={fields}
        onCreate={async (data)=>{ try { await employeeSkillService.create({ ...data, employeeId, proficiency: Number(data.proficiency), yearsOfExperience: Number(data.yearsOfExperience||0), lastAssessedAt: new Date().toISOString().slice(0,10) }); toast('Skill record added.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit Skill Record" subtitle="Update proficiency or details." submitLabel="Save" initialRecord={editing} fields={fields}
        onCreate={async (data)=>{ try { await employeeSkillService.update(editing.id, { ...data, proficiency: Number(data.proficiency), yearsOfExperience: Number(data.yearsOfExperience||0) }); toast('Skill record updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Remove skill record" message="Remove this skill record from the employee profile?" saving={saving} />
    </div>
  );
}
