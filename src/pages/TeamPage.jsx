import { useMemo, useState } from 'react';
import { Shield, UserPlus } from 'lucide-react';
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
import { userService } from '@/services/dataStore';
import { ROLE_LABELS } from '@/utils/statusHelpers';

export default function TeamPage() {
  const { toast } = useToast();
  const { users } = useStore();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !`${u.name} ${u.email} ${u.department} ${u.role}`.toLowerCase().includes(q)) return false;
      if (role !== 'all' && u.role !== role) return false;
      if (status !== 'all' && u.status !== status) return false;
      return true;
    });
  }, [users, query, role, status]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const fields = [
    { key: 'name', label: 'Full name', required: true },
    { key: 'email', label: 'Email', required: true, type: 'email' },
    { key: 'department', label: 'Department', required: false },
    { key: 'role', label: 'Role', type: 'select', required: true, options: Object.entries(ROLE_LABELS).map(([value,label])=>({value,label})), defaultValue:'employee' },
    { key: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'inactive',label:'Inactive'}], defaultValue:'active' },
  ];

  const confirmDelete = async () => { setSaving(true); try { await userService.remove(deleting.id); toast('User removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const columns = [
    { key: 'name', header: 'User', render: (u) => (<div><p className="font-medium text-ink">{u.name}</p><p className="text-xs text-ink-faint">{u.email}</p></div>) },
    { key: 'department', header: 'Department', render: (u) => <span className="text-ink-muted">{u.department || '-'}</span> },
    { key: 'role', header: 'Role', render: (u) => <span className="text-ink-muted">{ROLE_LABELS[u.role] || u.role}</span> },
    { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status || 'active'} size="sm" /> },
    { key: 'joinedAt', header: 'Joined', render: (u) => <span className="text-ink-muted">{u.joinedAt || '-'}</span> },
    { key: 'actions', header: 'Actions', render: (u) => <CrudRowActions permission="team.write" name={`user "${u.name}"`} onEdit={()=>setEditing(u)} onDelete={()=>setDeleting(u)} /> },
  ];

  return (
    <div>
      <PageHeader title="Users & Access" description="Manage workspace users and role-based access for administrators, HR, managers, and employees." actions={<Can permission="team.write"><AddButton label="Invite User" onClick={()=>setCreateOpen(true)} /></Can>} />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_200px_160px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search users..." />
        <FilterDropdown label="Role" value={role} onChange={(v)=>{setRole(v); setPage(1);}} options={[{value:'all',label:'All roles'}, ...Object.entries(ROLE_LABELS).map(([value,label])=>({value,label}))]} />
        <FilterDropdown label="Status" value={status} onChange={(v)=>{setStatus(v); setPage(1);}} options={[{value:'all',label:'All statuses'},{value:'active',label:'Active'},{value:'inactive',label:'Inactive'}]} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={Shield} title="No users found" message="Invite users to collaborate in this workspace." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={()=>setCreateOpen(false)} title="Invite User" subtitle="Add a user and assign a role." submitLabel="Invite User" fields={fields}
        onCreate={async (data)=>{ try { await userService.invite(data); toast('User invited.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditing(null)} title="Edit User" subtitle="Update user details and access role." submitLabel="Save Changes" initialRecord={editing} fields={fields}
        onCreate={async (data)=>{ try { await userService.update(editing.id, data); toast('User updated.'); setEditing(null);} catch(e){ toast(e.message,'error'); } }} />}
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Remove user" message={deleting?`Remove "${deleting.name}" from the workspace?`:''} saving={saving} />
    </div>
  );
}
