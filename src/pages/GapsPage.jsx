import { useMemo, useState } from 'react';
import { AlertTriangle, Wand2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import AddButton from '@/components/common/AddButton';
import Button from '@/components/common/Button';
import DataTable from '@/components/common/DataTable';
import SearchBar from '@/components/common/SearchBar';
import FilterDropdown from '@/components/common/FilterDropdown';
import StatusBadge from '@/components/common/StatusBadge';
import EmptyState from '@/components/common/EmptyState';
import Can from '@/components/auth/Can';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import CrudRowActions from '@/components/common/CrudRowActions';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { gapService } from '@/services/dataStore';

export default function GapsPage() {
  const { toast } = useToast();
  const { gaps, employees, roles, skills, employeeSkills, roleRequirements } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const empName = (id) => employees.find((e)=>e.id===id)?.name || 'Unknown';
  const roleName = (id) => roles.find((r)=>r.id===id)?.title || '-';
  const skillName = (id) => skills.find((s)=>s.id===id)?.name || 'Unknown';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gaps.filter((g) => {
      if (q && !`${empName(g.employeeId)} ${roleName(g.roleId)} ${skillName(g.skillId)} ${g.actionPlan}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && g.status !== status) return false;
      if (priority !== 'all' && g.priority !== priority) return false;
      return true;
    });
  }, [gaps, query, status, priority, employees, roles, skills]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const fields = [
    { key: 'employeeId', label: 'Employee', type: 'select', required: true, options: employees.map((e)=>({value:e.id,label:e.name})) },
    { key: 'roleId', label: 'Target role', type: 'select', required: false, options: [{value:'',label:'(None)'}, ...roles.map((r)=>({value:r.id,label:r.title}))] },
    { key: 'skillId', label: 'Skill', type: 'select', required: true, options: skills.map((s)=>({value:s.id,label:s.name})) },
    { key: 'currentLevel', label: 'Current level (1-5)', type: 'number', min:1, step:1, required: true, defaultValue: 2 },
    { key: 'requiredLevel', label: 'Required level (1-5)', type: 'number', min:1, step:1, required: true, defaultValue: 4 },
    { key: 'priority', label: 'Priority', type: 'select', options: [{value:'high',label:'High'},{value:'medium',label:'Medium'},{value:'low',label:'Low'}], defaultValue:'medium' },
    { key: 'status', label: 'Status', type: 'select', options: [{value:'open',label:'Open'},{value:'in_progress',label:'In Progress'},{value:'resolved',label:'Resolved'},{value:'deferred',label:'Deferred'}], defaultValue:'open' },
    { key: 'actionPlan', label: 'Action plan', type: 'textarea', required: false },
    { key: 'dueDate', label: 'Due date', type: 'date', required: false },
  ];

  const confirmDelete = async () => { setSaving(true); try { await gapService.remove(deleting.id); toast('Gap removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const generateGaps = async () => {
    // Compare employee skills against role requirements for selected/known mappings (by department match) - simple heuristic
    const existingKeys = new Set(gaps.map((g) => `${g.employeeId}|${g.roleId||''}|${g.skillId}`));
    let created = 0;
    for (const emp of employees) {
      const matchingRoles = roles.filter((r) => r.department === emp.department && r.status === 'active');
      for (const role of matchingRoles) {
        const reqs = roleRequirements.filter((rr) => rr.roleId === role.id);
        for (const req of reqs) {
          const es = employeeSkills.find((x) => x.employeeId === emp.id && x.skillId === req.skillId);
          const current = Number(es?.proficiency || 0);
          const required = Number(req.requiredLevel || 0);
          if (required > current) {
            const key = `${emp.id}|${role.id}|${req.skillId}`;
            if (existingKeys.has(key)) continue;
            await gapService.create({ employeeId: emp.id, roleId: role.id, skillId: req.skillId, currentLevel: Math.max(1,current || 1), requiredLevel: required, priority: (required-current)>=2?'high':'medium', status: 'open', actionPlan: '', dueDate: null });
            existingKeys.add(key); created++;
          }
        }
      }
    }
    toast(created ? `Generated ${created} gap record(s).` : 'No new gaps found.');
  };

  const columns = [
    { key: 'employee', header: 'Employee', render: (g) => <span className="font-medium text-ink">{empName(g.employeeId)}</span> },
    { key: 'role', header: 'Target Role', render: (g) => <span className="text-ink-muted">{roleName(g.roleId)}</span> },
    { key: 'skill', header: 'Skill', render: (g) => <span className="text-ink-muted">{skillName(g.skillId)}</span> },
    { key: 'gap', header: 'Gap', render: (g) => <span className="text-ink-muted">L{g.currentLevel} → L{g.requiredLevel} <span className="text-ink-faint">(gap {g.gap})</span></span> },
    { key: 'priority', header: 'Priority', render: (g) => <StatusBadge status={g.priority} size="sm" /> },
    { key: 'status', header: 'Status', render: (g) => <StatusBadge status={g.status} size="sm" /> },
    { key: 'dueDate', header: 'Due', render: (g) => <span className="text-ink-muted">{g.dueDate || '-'}</span> },
    { key: 'actions', header: 'Actions', render: (g) => <CrudRowActions permission="gaps.write" name="gap" onEdit={()=>setEditing(g)} onDelete={()=>setDeleting(g)} /> },
  ];

  return (
    <div>
      <PageHeader title="Skills Gaps" description="Identify capability gaps by comparing employee skills against role requirements, then track development actions."
        actions={<div className="flex items-center gap-2"><Can permission="gaps.write"><Button icon={Wand2} onClick={()=>void generateGaps()}>Generate Gaps</Button></Can><Can permission="gaps.write"><AddButton label="Add Gap" onClick={()=>setCreateOpen(true)} /></Can></div>} />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search gaps..." />
        <FilterDropdown label="Status" value={status} onChange={(v)=>{setStatus(v); setPage(1);}} options={[{value:'all',label:'All statuses'},{value:'open',label:'Open'},{value:'in_progress',label:'In Progress'},{value:'resolved',label:'Resolved'},{value:'deferred',label:'Deferred'}]} />
        <FilterDropdown label="Priority" value={priority} onChange={(v)=>{setPriority(v); setPage(1);}} options={[{value:'all',label:'All priorities'},{value:'high',label:'High'},{value:'medium',label:'Medium'},{value:'low',label:'Low'}]} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={AlertTriangle} title="No skill gaps" message="Record a gap or generate gaps from role requirements." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={()=>setCreateOpen(false)} title="Add Skill Gap" subtitle="Record a skill gap and development action." submitLabel="Create Gap" fields={fields}
        onCreate={async (data)=>{ try { await gapService.create({ ...data, currentLevel:Number(data.currentLevel), requiredLevel:Number(data.requiredLevel), roleId: data.roleId || null }); toast('Gap created.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit Skill Gap" subtitle="Update gap details and progress." submitLabel="Save Changes" initialRecord={{...editing, roleId: editing.roleId || ''}} fields={fields}
        onCreate={async (data)=>{ try { await gapService.update(editing.id, { ...data, currentLevel:Number(data.currentLevel), requiredLevel:Number(data.requiredLevel), roleId: data.roleId || null }); toast('Gap updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Delete gap" message="Delete this skill gap record?" saving={saving} />
    </div>
  );
}
