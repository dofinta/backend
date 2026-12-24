import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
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
import { roleService } from '@/services/dataStore';

export default function RolesPage() {
  const { toast } = useToast();
  const { roles, roleRequirements } = useStore();
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const depts = useMemo(() => ['all', ...Array.from(new Set(roles.map((r)=>r.department).filter(Boolean)))], [roles]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roles.filter((r) => {
      if (q && !`${r.title} ${r.department} ${r.description}`.toLowerCase().includes(q)) return false;
      if (dept !== 'all' && r.department !== dept) return false;
      if (status !== 'all' && r.status !== status) return false;
      return true;
    });
  }, [roles, query, dept, status]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const reqCount = (roleId) => roleRequirements.filter((rr)=>rr.roleId===roleId).length;
  const fields = [
    { key: 'title', label: 'Role title', required: true },
    { key: 'department', label: 'Department', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'responsibilities', label: 'Responsibilities', type: 'textarea', required: false },
    { key: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'draft',label:'Draft'},{value:'archived',label:'Archived'}], defaultValue:'active' },
  ];

  const confirmDelete = async () => { setSaving(true); try { await roleService.remove(deleting.id); toast('Role removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const columns = [
    { key: 'title', header: 'Role', render: (r) => (<div><Link to={`/dashboard/roles/${r.id}`} className="font-medium text-accent hover:underline">{r.title}</Link><p className="text-xs text-ink-faint line-clamp-1">{r.description}</p></div>) },
    { key: 'department', header: 'Department', render: (r) => <span className="text-ink-muted">{r.department}</span> },
    { key: 'requirements', header: 'Required Skills', render: (r) => <span className="text-ink-muted">{reqCount(r.id)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} size="sm" /> },
    { key: 'actions', header: 'Actions', render: (r) => <CrudRowActions permission="roles.write" name={`role "${r.title}"`} onEdit={()=>setEditing(r)} onDelete={()=>setDeleting(r)} /> },
  ];

  return (
    <div>
      <PageHeader title="Role Requirements" description="Define job roles, responsibilities, and the skills/ proficiency levels required for each role." actions={<Can permission="roles.write"><AddButton label="Add Role" onClick={()=>setCreateOpen(true)} /></Can>} />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px_160px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search roles..." />
        <FilterDropdown label="Department" value={dept} onChange={(v)=>{setDept(v); setPage(1);}} options={depts.map((d)=>({value:d,label:d==='all'?'All departments':d}))} />
        <FilterDropdown label="Status" value={status} onChange={(v)=>{setStatus(v); setPage(1);}} options={[{value:'all',label:'All statuses'},{value:'active',label:'Active'},{value:'draft',label:'Draft'},{value:'archived',label:'Archived'}]} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={Briefcase} title="No roles defined" message="Create a role profile to define required skills." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={()=>setCreateOpen(false)} title="Add Role" subtitle="Create a job role profile." submitLabel="Create Role" fields={fields}
        onCreate={async (data)=>{ try { await roleService.create(data); toast('Role created.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit Role" subtitle="Update role details." submitLabel="Save Changes" initialRecord={editing} fields={fields}
        onCreate={async (data)=>{ try { await roleService.update(editing.id, data); toast('Role updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Delete role" message={deleting ? `Delete "${deleting.title}" and its skill requirements?` : ''} saving={saving} />
    </div>
  );
}
