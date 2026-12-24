import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, Plus } from 'lucide-react';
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
import { roleRequirementService } from '@/services/dataStore';
import { proficiencyLabel } from '@/utils/statusHelpers';

export default function RoleDetailsPage() {
  const { roleId } = useParams();
  const { toast } = useToast();
  const { roles, roleRequirements, skills, gaps, employees } = useStore();
  const role = roles.find((r) => r.id === roleId);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const reqs = useMemo(() => roleRequirements.filter((rr) => rr.roleId === roleId), [roleRequirements, roleId]);
  const roleGaps = useMemo(() => gaps.filter((g) => g.roleId === roleId), [gaps, roleId]);
  const skillName = (id) => skills.find((s)=>s.id===id)?.name || 'Unknown skill';
  const empName = (id) => employees.find((e)=>e.id===id)?.name || 'Employee';

  if (!role) return <div className="space-y-4"><Link to="/dashboard/roles" className="inline-flex items-center gap-2 text-sm text-accent hover:underline"><ArrowLeft size={14}/>Back to roles</Link><EmptyState icon={Briefcase} title="Role not found" message="This role profile does not exist." /></div>;

  const fields = [
    { key: 'skillId', label: 'Skill', type: 'select', required: true, options: skills.map((s)=>({value:s.id,label:s.name})) },
    { key: 'requiredLevel', label: 'Required proficiency (1-5)', type: 'number', min:1, step:1, required: true, defaultValue: 3 },
    { key: 'priority', label: 'Priority', type: 'select', options: [{value:'must_have',label:'Must-have'},{value:'nice_to_have',label:'Nice-to-have'}], defaultValue:'must_have' },
    { key: 'notes', label: 'Notes', required: false },
  ];

  const confirmDelete = async () => { setSaving(true); try { await roleRequirementService.remove(deleting.id); toast('Requirement removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const reqCols = [
    { key: 'skill', header: 'Skill', render: (r) => <span className="font-medium text-ink">{skillName(r.skillId)}</span> },
    { key: 'requiredLevel', header: 'Required Level', render: (r) => <span className="text-ink-muted">{proficiencyLabel(r.requiredLevel)}</span> },
    { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} size="sm" /> },
    { key: 'notes', header: 'Notes', render: (r) => <span className="text-ink-muted">{r.notes || '-'}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <CrudRowActions permission="roles.write" name="requirement" onEdit={()=>setEditing(r)} onDelete={()=>setDeleting(r)} /> },
  ];
  const gapCols = [
    { key: 'employee', header: 'Employee', render: (r) => <span className="text-ink">{empName(r.employeeId)}</span> },
    { key: 'skill', header: 'Skill', render: (r) => <span className="text-ink-muted">{skillName(r.skillId)}</span> },
    { key: 'gap', header: 'Gap', render: (r) => <span className="text-ink-muted">L{r.currentLevel} → L{r.requiredLevel} (gap {r.gap})</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} size="sm" /> },
  ];

  return (
    <div className="space-y-6">
      <Link to="/dashboard/roles" className="inline-flex items-center gap-2 text-sm text-accent hover:underline"><ArrowLeft size={14}/>Back to roles</Link>
      <PageHeader title={role.title} description={`${role.department} · ${role.description}`} actions={<StatusBadge status={role.status} />} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="mb-3 font-display text-sm font-semibold text-ink">Role Details</h3>
          <dl className="space-y-2 text-sm">
            <div><dt className="text-ink-faint">Department</dt><dd className="text-ink">{role.department}</dd></div>
            <div><dt className="mt-2 text-ink-faint">Responsibilities</dt><dd className="whitespace-pre-wrap text-ink">{role.responsibilities || '-'}</dd></div>
          </dl>
        </div>
        <div className="rounded-lg border border-line bg-card md:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div><h3 className="font-display text-sm font-semibold text-ink">Required Skills</h3><p className="text-xs text-ink-faint">Skills and proficiency levels expected for this role</p></div>
            <Can permission="roles.write"><Button size="sm" variant="primary" icon={Plus} onClick={()=>setAddOpen(true)}>Add Requirement</Button></Can>
          </div>
          <DataTable columns={reqCols} rows={reqs} emptyState={<EmptyState icon={Briefcase} title="No requirements" message="Add required skills for this role." />} />
        </div>
      </div>

      <div className="rounded-lg border border-line bg-card">
        <div className="border-b border-line px-5 py-4"><h3 className="font-display text-sm font-semibold text-ink">Related Skill Gaps</h3><p className="text-xs text-ink-faint">Gaps identified against this role</p></div>
        <DataTable columns={gapCols} rows={roleGaps} emptyState={<EmptyState icon={Briefcase} title="No gaps for this role" message="Gaps linked to this role will appear here." />} />
      </div>

      <CreateRecordModal controlledOpen={addOpen} onCloseControlled={()=>setAddOpen(false)} title="Add Skill Requirement" subtitle={`Define a required skill for ${role.title}.`} submitLabel="Add Requirement" fields={fields}
        onCreate={async (data)=>{ try { await roleRequirementService.create({ ...data, roleId, requiredLevel: Number(data.requiredLevel) }); toast('Requirement added.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit Requirement" subtitle="Update required skill." submitLabel="Save" initialRecord={editing} fields={fields}
        onCreate={async (data)=>{ try { await roleRequirementService.update(editing.id, { ...data, requiredLevel: Number(data.requiredLevel) }); toast('Requirement updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Remove requirement" message="Remove this skill requirement from the role?" saving={saving} />
    </div>
  );
}
