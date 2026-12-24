import { useMemo, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import AddButton from '@/components/common/AddButton';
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
import { assessmentService } from '@/services/dataStore';

export default function AssessmentsPage() {
  const { toast } = useToast();
  const { assessments, employees, skills } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const empName = (id) => employees.find((e)=>e.id===id)?.name || 'Unknown';
  const skillName = (id) => skills.find((s)=>s.id===id)?.name || 'Unknown';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assessments.filter((a) => {
      if (q && !`${empName(a.employeeId)} ${skillName(a.skillId)} ${a.criteria} ${a.notes}`.toLowerCase().includes(q)) return false;
      if (status !== 'all' && a.status !== status) return false;
      return true;
    });
  }, [assessments, query, status, employees, skills]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const fields = [
    { key: 'employeeId', label: 'Employee', type: 'select', required: true, options: employees.map((e)=>({value:e.id,label:e.name})) },
    { key: 'skillId', label: 'Skill', type: 'select', required: true, options: skills.map((s)=>({value:s.id,label:s.name})) },
    { key: 'assessedLevel', label: 'Assessed level (1-5)', type: 'number', min:1, step:1, required: true, defaultValue: 3 },
    { key: 'criteria', label: 'Assessment criteria', required: true },
    { key: 'assessmentDate', label: 'Assessment date', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0,10) },
    { key: 'status', label: 'Status', type: 'select', options: [{value:'completed',label:'Completed'},{value:'draft',label:'Draft'}], defaultValue: 'completed' },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ];

  const confirmDelete = async () => { setSaving(true); try { await assessmentService.remove(deleting.id); toast('Assessment removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const columns = [
    { key: 'employee', header: 'Employee', render: (a) => <span className="font-medium text-ink">{empName(a.employeeId)}</span> },
    { key: 'skill', header: 'Skill', render: (a) => <span className="text-ink-muted">{skillName(a.skillId)}</span> },
    { key: 'assessedLevel', header: 'Level', render: (a) => <span className="rounded border border-accent/30 bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">L{a.assessedLevel}</span> },
    { key: 'criteria', header: 'Criteria', render: (a) => <span className="block max-w-xs truncate text-ink-muted" title={a.criteria}>{a.criteria}</span> },
    { key: 'assessmentDate', header: 'Date', render: (a) => <span className="text-ink-muted">{a.assessmentDate}</span> },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} size="sm" /> },
    { key: 'actions', header: 'Actions', render: (a) => <CrudRowActions permission="assessments.write" name="assessment" onEdit={()=>setEditing(a)} onDelete={()=>setDeleting(a)} /> },
  ];

  return (
    <div>
      <PageHeader title="Skills Assessments" description="Record employee skill assessments, track proficiency levels, and maintain assessment history." actions={<Can permission="assessments.write"><AddButton label="Record Assessment" onClick={()=>setCreateOpen(true)} /></Can>} />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search assessments..." />
        <FilterDropdown label="Status" value={status} onChange={(v)=>{setStatus(v); setPage(1);}} options={[{value:'all',label:'All statuses'},{value:'completed',label:'Completed'},{value:'draft',label:'Draft'}]} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={ClipboardCheck} title="No assessments yet" message="Record a skill assessment to start tracking capability." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={()=>setCreateOpen(false)} title="Record Assessment" subtitle="Record a skill assessment for an employee." submitLabel="Save Assessment" fields={fields}
        onCreate={async (data)=>{ try { await assessmentService.create({ ...data, assessedLevel: Number(data.assessedLevel) }); toast('Assessment recorded.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit Assessment" subtitle="Update assessment record." submitLabel="Save Changes" initialRecord={editing} fields={fields}
        onCreate={async (data)=>{ try { await assessmentService.update(editing.id, { ...data, assessedLevel: Number(data.assessedLevel) }); toast('Assessment updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Delete assessment" message="Delete this assessment record?" saving={saving} />
    </div>
  );
}
