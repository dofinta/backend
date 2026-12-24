import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, Eye, Film } from 'lucide-react';
import { useStore } from '../../hooks/useDashboardData';
import { projectProgress } from '../../data/projects';
import { languageName } from '../../data/languages';
import StatusBadge from '../common/StatusBadge';
import ProgressBar from '../common/ProgressBar';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';
import EmptyState from '../common/EmptyState';
import { formatDate, deadlineLabel } from '../../utils/formatDate';

export default function RecentProjectsTable({ limit = 5 }) {
  const { projects, users } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortDesc, setSortDesc] = useState(true);

  const statuses = useMemo(() => {
    const unique = [...new Set(projects.map((p) => p.status))];
    return [{ value: 'all', label: 'All statuses' }, ...unique.map((s) => ({ value: s, label: s.replace(/_/g, ' ') }))];
  }, [projects]);

  const rows = useMemo(() => {
    let list = projects.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    list = [...list].sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sortDesc ? db - da : da - db;
    });
    return limit ? list.slice(0, limit) : list;
  }, [projects, query, statusFilter, sortDesc, limit]);

  return (
    <div className="rounded-lg border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Recent Projects</h3>
          <p className="text-xs text-ink-faint">Latest localization projects in the workspace</p>
        </div>
        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
          <SearchBar value={query} onChange={setQuery} placeholder="Search projects..." className="w-full sm:w-52" />
          <FilterDropdown value={statusFilter} onChange={setStatusFilter} options={statuses} className="w-36" label="Filter by status" />
          <button
            onClick={() => setSortDesc((d) => !d)}
            className="flex h-9 items-center gap-1.5 rounded-md border border-line bg-card px-2.5 text-xs text-ink-muted transition-colors hover:border-line/80 hover:text-ink"
            title="Toggle sort order"
          >
            <ArrowUpDown size={13} />
            {sortDesc ? 'Newest' : 'Oldest'}
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Film} title="No projects found" message="Try adjusting your search or filters." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-y border-line">
                {['Project', 'Source', 'Targets', 'Manager', 'Progress', 'Status', 'Deadline', ''].map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const manager = users.find((u) => u.id === p.managerId);
                const progress = projectProgress(p);
                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/dashboard/projects/${p.id}`)}
                    className="cursor-pointer border-b border-line/60 transition-colors last:border-0 hover:bg-elevated/50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.thumbnail ? (
                          <img src={p.thumbnail} alt="" className="h-9 w-12 shrink-0 rounded border border-line object-cover" loading="lazy" />
                        ) : (
                          <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded border border-line bg-elevated">
                            <Film size={14} className="text-ink-faint" />
                          </span>
                        )}
                        <span className="max-w-[200px]">
                          <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                          <span className="block truncate text-xs text-ink-faint">{p.category}</span>
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{languageName(p.sourceLanguage)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{p.targetLanguages.length} languages</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-muted">{manager?.name ?? '-'}</td>
                    <td className="px-4 py-3">
                      <ProgressBar value={progress} size="sm" showLabel className="w-24" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <span className="block text-ink-muted">{formatDate(p.deadline)}</span>
                      <span className={`block text-[11px] ${deadlineLabel(p.deadline).includes('overdue') ? 'text-bad' : 'text-ink-faint'}`}>
                        {deadlineLabel(p.deadline)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-accent">
                        <Eye size={13} /> View
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
