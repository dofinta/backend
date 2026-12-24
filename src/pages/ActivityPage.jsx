import { useMemo, useState } from 'react';
import { ScrollText } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import SearchBar from '@/components/common/SearchBar';
import FilterDropdown from '@/components/common/FilterDropdown';
import EmptyState from '@/components/common/EmptyState';
import Can from '@/components/auth/Can';
import CrudRowActions from '@/components/common/CrudRowActions';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { activityService } from '@/services/dataStore';
import { formatDateTime, timeAgo } from '@/utils/formatDate';

export default function ActivityPage() {
  const { toast } = useToast();
  const { activity, users } = useStore();
  const [query, setQuery] = useState('');
  const [module, setModule] = useState('all');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const userName = (id) => users.find((u)=>u.id===id)?.name || 'System';
  const modules = useMemo(() => ['all', ...Array.from(new Set(activity.map((a)=>a.module).filter(Boolean)))], [activity]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activity.filter((a) => {
      if (q && !`${a.action} ${a.module} ${a.details} ${userName(a.userId)}`.toLowerCase().includes(q)) return false;
      if (module !== 'all' && a.module !== module) return false;
      return true;
    });
  }, [activity, query, module, users]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 12, page);

  const confirmDelete = async () => { setSaving(true); try { await activityService.remove(deleting.id); toast('Activity entry removed.'); setDeleting(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const columns = [
    { key: 'createdAt', header: 'Time', render: (a) => (<div><p className="text-sm text-ink">{timeAgo(a.createdAt)}</p><p className="text-[11px] text-ink-faint">{formatDateTime(a.createdAt)}</p></div>) },
    { key: 'user', header: 'User', render: (a) => <span className="text-ink-muted">{userName(a.userId)}</span> },
    { key: 'module', header: 'Module', render: (a) => <span className="rounded border border-line bg-elevated px-2 py-0.5 text-xs text-ink-muted">{a.module}</span> },
    { key: 'action', header: 'Action', render: (a) => <span className="font-medium text-ink">{a.action}</span> },
    { key: 'details', header: 'Details', render: (a) => <span className="block max-w-md truncate text-ink-muted" title={a.details}>{a.details}</span> },
    { key: 'actions', header: 'Actions', render: (a) => <CrudRowActions permission="activity.write" name="activity entry" onDelete={()=>setDeleting(a)} /> },
  ];

  return (
    <div>
      <PageHeader title="Activity Logs" description="Review profile changes, assessment updates, skills classification changes, and development status modifications." />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search activity..." />
        <FilterDropdown label="Module" value={module} onChange={(v)=>{setModule(v); setPage(1);}} options={modules.map((m)=>({value:m,label:m==='all'?'All modules':m}))} />
      </div>
      <div className="rounded-lg border border-line bg-card">
        <DataTable columns={columns} rows={pageItems} keyField="id" emptyState={<EmptyState icon={ScrollText} title="No activity yet" message="Actions performed in the workspace will appear here." />} />
        <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>
      <ConfirmDialog open={Boolean(deleting)} onClose={()=>setDeleting(null)} onConfirm={()=>void confirmDelete()} title="Delete activity entry" message="Delete this activity log entry?" saving={saving} />
    </div>
  );
}
