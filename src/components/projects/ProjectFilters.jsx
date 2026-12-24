import { LayoutGrid, List } from 'lucide-react';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';

export default function ProjectFilters({
  query,
  onQuery,
  status,
  onStatus,
  sourceLanguage,
  onSourceLanguage,
  manager,
  onManager,
  sort,
  onSort,
  view,
  onView,
  statusOptions,
  languageOptions,
  managerOptions,
  sortOptions,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBar value={query} onChange={onQuery} placeholder="Search projects..." className="min-w-[180px] flex-1 sm:max-w-xs" />
      <FilterDropdown value={status} onChange={onStatus} options={statusOptions} label="Status filter" className="w-36" />
      <FilterDropdown value={sourceLanguage} onChange={onSourceLanguage} options={languageOptions} label="Source language filter" className="w-40" />
      <FilterDropdown value={manager} onChange={onManager} options={managerOptions} label="Manager filter" className="w-40" />
      <FilterDropdown value={sort} onChange={onSort} options={sortOptions} label="Sort" className="w-44" />
      <div className="flex rounded-md border border-line bg-card p-0.5" role="group" aria-label="View mode">
        <button
          onClick={() => onView('grid')}
          className={`rounded p-1.5 transition-colors ${view === 'grid' ? 'bg-elevated text-ink' : 'text-ink-faint hover:text-ink-muted'}`}
          aria-label="Grid view"
          title="Grid view"
        >
          <LayoutGrid size={14} />
        </button>
        <button
          onClick={() => onView('list')}
          className={`rounded p-1.5 transition-colors ${view === 'list' ? 'bg-elevated text-ink' : 'text-ink-faint hover:text-ink-muted'}`}
          aria-label="List view"
          title="List view"
        >
          <List size={14} />
        </button>
      </div>
    </div>
  );
}
