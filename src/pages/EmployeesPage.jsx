import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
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
import { employeeService } from '@/services/dataStore';

export default function EmployeesPage() {
  const { toast } = useToast();
  const { employees } = useStore();
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const depts = useMemo(() => ['all', ...Array.from(new Set(employees.map((e)=>e.department).filter(Boolean)))], [employees]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((e) => {
      if (q && !`${e.name} ${e.email} ${e.department} ${e.designation} ${e.qualifications}`.toLowerCase().includes(q)) return false;
      if (dept !== 'all' && e.department !== dept) return false;
      if (status !== 'all' && e.status !== status) return false;
      return true;
    });
  }, [employees, query, dept, status]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const fields = [
    { key: 'name', label: 'Full name', required: true },
    { key: 'email', label: 'Email', required: true, type: 'email' },
    { key: 'department', label: 'Department', required: true },
    { key: 'designation', label: 'Designation', required: true },
    { key: 'experienceYears', label: 'Years of experience', type: 'number', defaultValue: 0 },
    { key: 'qualifications', label: 'Qualifications', required: false },
    { key: 'location', label: 'Location', required: false },
    { key: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'inactive',label:'Inactive'},{value:'on_leave',label:'On Leave'}], defaultValue:'active' },
  ];

  const confirmDelete = async () => {
    setSaving(true);
    try { await employeeService.remove(deleting.id); toast(`"${deleting.name}" was removed.`); setDeleting(null); } catch (e) { toast(e.message,'error'); } finally { setSaving(false); }
  };

  const columns = [
    { key: 'name', header: 'Employee', render: (e) => (<div><Link to={`/dashboard/employees/${e.id}`} className="font-medium text-accent hover:underline">{e.name}</Link><p className="text-xs text-ink-faint">{e.email}</p></div>) },
    { key: 'department', header: 'Department', render: (e) => <span className="text-ink-muted">{e.department}</span> },
    { key: 'designation', header: 'Designation', render: (e) => <span className="text-ink-muted">{e.designation}</span> },
    { key: 'experienceYears', header: 'Experience', render: (e) => <span className="text-ink-muted">{e.experienceYears ?? 0} yrs</span> },
    { key: 'status', header: 'Status', render: (e) => <StatusBadge status={e.status} size="sm" /> },
    { key: 'actions', header: 'Actions', render: (e) => <CrudRowActions permission="employees.write" name={`employee "${e.name}"`} onEdit={() => setEditing(e)} onDelete={() => setDeleting(e)} /> },
  ];

  return (
    <div>
      <PageHeader title="Employee Profiles" description="Maintain employee profiles, departments, qualifications, and professional information." actions={<Can permission="employees.write"><AddButton label="Add Employee" onClick={() => setCreateOpen(true)} /></Can>} />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px_160px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search employees..." />
        <FilterDropdown label="Department" value={dept} onChange={(v)=>{setDept(v); setPage(1);}} options={depts.map((d)=>({value:d,label:d==='all'?'All departments':d}))} />
        <FilterDropdown label="Status" value={status} onChange={(v)=>{setStatus(v); setPage(1);}} options={[{value:'all',label:'All statuses'},{value:'active',label:'Active'},{value:'inactive',label:'Inactive'},{value:'on_leave',label:'On Leave'}]} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={Users} title="No employees found" message="Add an employee profile to get started." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={() => setCreateOpen(false)} title="Add Employee" subtitle="Create a new employee profile." submitLabel="Create Employee" fields={fields}
        onCreate={async (data) => { try { await employeeService.create({ ...data, experienceYears: Number(data.experienceYears||0) }); toast('Employee profile created.'); } catch(e){ toast(e.message,'error'); } }} />
      {editing && (
        <CreateRecordModal controlledOpen onCloseControlled={() => setEditing(null)} title="Edit Employee" subtitle="Update employee profile details." submitLabel="Save Changes" initialRecord={editing} fields={fields}
          onCreate={async (data) => { try { await employeeService.update(editing.id, { ...data, experienceYears: Number(data.experienceYears||0) }); toast('Employee updated.'); setEditing(null); } catch(e){ toast(e.message,'error'); } }} />
      )}
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => void confirmDelete()} title="Delete employee" message={deleting ? `Delete "${deleting.name}"? Related skill records may remain orphaned.` : ''} saving={saving} />
    </div>
  );
}
